import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/mysql'
import { CreateSalesRepData, UpdateSalesRepData } from '@/types/sales'

// GET - Fetch all sales reps with user details
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')
    
    // Fetch sales reps from MySQL joined with users table for email/name and regions for region name
    let sql = `
      SELECT 
        sr.*,
        u.email,
        u.full_name,
        u.phone,
        SUBSTRING_INDEX(u.full_name, ' ', 1) as firstName,
        SUBSTRING_INDEX(u.full_name, ' ', -1) as lastName,
        r.name as regionName
      FROM sales_reps sr
      LEFT JOIN users u ON sr.user_id = u.id
      LEFT JOIN regions r ON sr.region_id = r.id
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (status) {
      sql += ' AND sr.is_active = ?';
      params.push(status === 'active' ? 1 : 0);
    }
    
    if (userId) {
      sql += ' AND sr.user_id = ?';
      params.push(userId);
    }
    
    sql += ' ORDER BY sr.created_at DESC';
    
    const salesReps = await query<any>(sql, params);

    // Transform snake_case to camelCase for frontend
    const transformedReps = salesReps.map((rep: any) => ({
      id: rep.id,
      userId: rep.user_id,
      email: rep.email,
      firstName: rep.firstName,
      lastName: rep.lastName,
      fullName: rep.full_name,
      phone: rep.phone,
      regionId: rep.region_id ? String(rep.region_id) : undefined,
      regionName: rep.regionName,
      employeeId: rep.employee_id,
      commissionRate: rep.commission_rate,
      status: rep.is_active ? 'active' : 'inactive',
      isActive: rep.is_active === 1,
      hireDate: rep.hire_date,
      terminationDate: rep.termination_date,
      role: 'sales-rep',
      createdAt: rep.created_at,
      updatedAt: rep.updated_at,
      targets: rep.targets ? JSON.parse(rep.targets) : undefined,
      performance: rep.performance ? JSON.parse(rep.performance) : undefined
    }));

    return NextResponse.json(transformedReps)
  } catch (error) {
    console.error('Error in GET /api/admin/sales/reps:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create new sales rep
// IMPORTANT: This is the ONLY way to create sales rep accounts
// Public registration route only creates distributor accounts
export async function POST(request: NextRequest) {
  try {
    const repData = await request.json();
    const { email, firstName, lastName, phone, regionId, password, employeeId, commissionRate } = repData;

    // Basic validation
    if (!email || !firstName || !lastName || !password) {
      return NextResponse.json({ 
        error: 'Required fields: email, firstName, lastName, password' 
      }, { status: 400 });
    }

    // Check if email already exists in users table
    const existingUser = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }

    // Import bcrypt to hash password
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user account with sales_rep role
    const userResult = await query(
      `INSERT INTO users (email, password_hash, full_name, phone, role, is_active, email_confirmed, created_at, updated_at) 
       VALUES (?, ?, ?, ?, 'sales_rep', 1, 1, NOW(), NOW())`,
      [email, passwordHash, `${firstName} ${lastName}`, phone || null]
    );

    const userId = (userResult as any).insertId;

    // Insert sales rep record (only using columns that exist in the table)
    const result = await query(
      `INSERT INTO sales_reps (user_id, employee_id, region_id, commission_rate, is_active, hire_date, created_at, updated_at) 
       VALUES (?, ?, ?, ?, 1, CURDATE(), NOW(), NOW())`,
      [userId, employeeId || null, regionId || null, commissionRate || 0]
    );

    const repId = (result as any).insertId;

    // Fetch the created sales rep joined with user and region data
    const newRep = await query<any>(
      `SELECT sr.*, u.email, u.full_name, u.phone, r.name as regionName,
       SUBSTRING_INDEX(u.full_name, ' ', 1) as firstName,
       SUBSTRING_INDEX(u.full_name, ' ', -1) as lastName
       FROM sales_reps sr 
       JOIN users u ON sr.user_id = u.id 
       LEFT JOIN regions r ON sr.region_id = r.id
       WHERE sr.id = ?`, 
      [repId]
    );
    
    const rep = newRep[0];
    const transformedRep = {
      id: rep.id,
      userId: rep.user_id,
      email: rep.email,
      firstName: rep.firstName,
      lastName: rep.lastName,
      fullName: rep.full_name,
      phone: rep.phone,
      regionId: rep.region_id ? String(rep.region_id) : undefined,
      regionName: rep.regionName,
      employeeId: rep.employee_id,
      commissionRate: rep.commission_rate,
      status: 'active',
      isActive: true,
      hireDate: rep.hire_date,
      role: 'sales-rep',
      createdAt: rep.created_at,
      updatedAt: rep.updated_at
    };
    
    return NextResponse.json({ 
      success: true, 
      data: transformedRep,
      message: 'Sales rep account created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/admin/sales/reps:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - Update sales rep
export async function PUT(request: NextRequest) {
  try {
    const repData = await request.json();
    const { id, email, firstName, lastName, phone, regionId, employeeId, commissionRate, isActive } = repData;

    // Basic validation
    if (!id) {
      return NextResponse.json({ 
        error: 'Sales rep ID is required' 
      }, { status: 400 });
    }

    // Get the sales rep to find the user_id
    const existing = await query('SELECT user_id FROM sales_reps WHERE id = ?', [id]);
    if (existing.length === 0) {
      return NextResponse.json({ error: 'Sales rep not found' }, { status: 404 });
    }

    const userId = existing[0].user_id;

    // Update user table if email/name/phone provided
    if (email || firstName || lastName || phone !== undefined) {
      const fullName = (firstName && lastName) ? `${firstName} ${lastName}` : undefined;
      
      const userUpdates: string[] = [];
      const userParams: any[] = [];
      
      if (email) {
        // Check if email is already used by another user
        const emailCheck = await query('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId]);
        if (emailCheck.length > 0) {
          return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
        }
        userUpdates.push('email = ?');
        userParams.push(email);
      }
      if (fullName) {
        userUpdates.push('full_name = ?');
        userParams.push(fullName);
      }
      if (phone !== undefined) {
        userUpdates.push('phone = ?');
        userParams.push(phone);
      }
      
      if (userUpdates.length > 0) {
        userUpdates.push('updated_at = NOW()');
        userParams.push(userId);
        await query(
          `UPDATE users SET ${userUpdates.join(', ')} WHERE id = ?`,
          userParams
        );
      }
    }

    // Update sales_reps table
    const repUpdates: string[] = [];
    const repParams: any[] = [];
    
    if (employeeId !== undefined) {
      repUpdates.push('employee_id = ?');
      repParams.push(employeeId);
    }
    if (regionId !== undefined) {
      repUpdates.push('region_id = ?');
      repParams.push(regionId);
    }
    if (commissionRate !== undefined) {
      repUpdates.push('commission_rate = ?');
      repParams.push(commissionRate);
    }
    if (isActive !== undefined) {
      repUpdates.push('is_active = ?');
      repParams.push(isActive ? 1 : 0);
    }
    
    if (repUpdates.length > 0) {
      repUpdates.push('updated_at = NOW()');
      repParams.push(id);
      await query(
        `UPDATE sales_reps SET ${repUpdates.join(', ')} WHERE id = ?`,
        repParams
      );
    }

    // Fetch updated sales rep with user data
    const updatedRep = await query<any>(
      `SELECT sr.*, u.email, u.full_name, u.phone, r.name as regionName,
              SUBSTRING_INDEX(u.full_name, ' ', 1) as firstName,
              SUBSTRING_INDEX(u.full_name, ' ', -1) as lastName
       FROM sales_reps sr 
       JOIN users u ON sr.user_id = u.id 
       LEFT JOIN regions r ON sr.region_id = r.id
       WHERE sr.id = ?`, 
      [id]
    );
    
    const rep = updatedRep[0];
    const transformedRep = {
      id: rep.id,
      userId: rep.user_id,
      email: rep.email,
      firstName: rep.firstName,
      lastName: rep.lastName,
      fullName: rep.full_name,
      phone: rep.phone,
      regionId: rep.region_id ? String(rep.region_id) : undefined,
      regionName: rep.regionName,
      employeeId: rep.employee_id,
      commissionRate: rep.commission_rate,
      status: rep.is_active ? 'active' : 'inactive',
      isActive: rep.is_active === 1,
      hireDate: rep.hire_date,
      terminationDate: rep.termination_date,
      role: 'sales-rep',
      createdAt: rep.created_at,
      updatedAt: rep.updated_at
    };
    
    return NextResponse.json({ 
      success: true, 
      data: transformedRep,
      message: 'Sales rep updated successfully'
    });
  } catch (error) {
    console.error('Error in PUT /api/admin/sales/reps:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}