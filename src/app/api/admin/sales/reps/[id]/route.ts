import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const salesRep = await query(
      `SELECT sr.*, u.email, u.full_name, u.phone,
              SUBSTRING_INDEX(u.full_name, ' ', 1) as firstName,
              SUBSTRING_INDEX(u.full_name, ' ', -1) as lastName,
              r.name as regionName
       FROM sales_reps sr 
       LEFT JOIN users u ON sr.user_id = u.id 
       LEFT JOIN regions r ON sr.region_id = r.id
       WHERE sr.id = ?`, 
      [id]
    );

    if (salesRep.length === 0) {
      return NextResponse.json({ error: 'Sales rep not found' }, { status: 404 });
    }

    return NextResponse.json(salesRep[0]);
  } catch (error) {
    console.error('Error in GET /api/admin/sales/reps/[id]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const repData = await request.json();
    const { email, firstName, lastName, phone, regionId, employeeId, commissionRate, isActive } = repData;

    console.log('Update sales rep data received:', { id, email, firstName, lastName, phone, regionId, employeeId, commissionRate, isActive });

    const existing = await query('SELECT user_id FROM sales_reps WHERE id = ?', [id]);
    if (existing.length === 0) {
      return NextResponse.json({ error: 'Sales rep not found' }, { status: 404 });
    }

    const userId = existing[0].user_id;

    if (email || firstName || lastName || phone !== undefined) {
      const fullName = (firstName && lastName) ? `${firstName} ${lastName}` : undefined;
      
      const userUpdates: string[] = [];
      const userParams: any[] = [];
      
      if (email) {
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

    const repUpdates: string[] = [];
    const repParams: any[] = [];
    
    if (employeeId !== undefined) {
      repUpdates.push('employee_id = ?');
      repParams.push(employeeId || null);
    }
    if (regionId !== undefined) {
      repUpdates.push('region_id = ?');
      repParams.push(regionId === '' ? null : regionId);
    }
    if (commissionRate !== undefined) {
      repUpdates.push('commission_rate = ?');
      repParams.push(commissionRate || null);
    }
    if (isActive !== undefined) {
      repUpdates.push('is_active = ?');
      repParams.push(isActive ? 1 : 0);
    }
    
    console.log('Sales rep table updates:', { repUpdates, repParams });
    
    if (repUpdates.length > 0) {
      repUpdates.push('updated_at = NOW()');
      repParams.push(id);
      const updateSQL = `UPDATE sales_reps SET ${repUpdates.join(', ')} WHERE id = ?`;
      console.log('Executing SQL:', updateSQL, 'with params:', repParams);
      await query(updateSQL, repParams);
    }

    const updatedRep = await query(
      `SELECT sr.*, u.email, u.full_name, u.phone,
              SUBSTRING_INDEX(u.full_name, ' ', 1) as firstName,
              SUBSTRING_INDEX(u.full_name, ' ', -1) as lastName,
              r.name as regionName
       FROM sales_reps sr 
       JOIN users u ON sr.user_id = u.id 
       LEFT JOIN regions r ON sr.region_id = r.id
       WHERE sr.id = ?`, 
      [id]
    );
    
    return NextResponse.json({ 
      success: true, 
      data: updatedRep[0],
      message: 'Sales rep updated successfully'
    });
  } catch (error) {
    console.error('Error in PUT /api/admin/sales/reps/[id]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const salesRep = await query('SELECT user_id FROM sales_reps WHERE id = ?', [id]);
    if (salesRep.length === 0) {
      return NextResponse.json({ error: 'Sales rep not found' }, { status: 404 });
    }

    const userId = salesRep[0].user_id;

    await query('DELETE FROM sales_reps WHERE id = ?', [id]);
    await query('UPDATE users SET is_active = 0 WHERE id = ?', [userId]);

    return NextResponse.json({ 
      success: true,
      message: 'Sales rep deleted successfully'
    });
  } catch (error) {
    console.error('Error in DELETE /api/admin/sales/reps/[id]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
