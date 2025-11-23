import { NextRequest, NextResponse } from 'next/server';
import { registerUser } from '@/lib/auth';
import { query, insert, transaction } from '@/lib/mysql';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      companyName,
      phoneNumber,
      businessRegistrationCertificate,
      firstName,
      lastName,
      email,
      nationalIdFront,
      nationalIdBack,
      location,
      city,
      county,
      country,
      password,
      regionId,
      salesRepId,
      howDidYouHear
    } = body;

    // Validate required fields
    if (!companyName || !phoneNumber || !firstName || !lastName || !email || !location || !city || !county || !country || !password || !regionId) {
      return NextResponse.json(
        { error: 'All required fields must be filled, including region selection' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUsers = await query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json(
        { error: 'A user with this email already exists' },
        { status: 400 }
      );
    }

    // Use transaction to ensure all data is created together
    const result = await transaction(async (connection) => {
      // Register user with pending status (is_active = false)
      // NOTE: Public registration is ONLY for distributors
      // Sales rep accounts can ONLY be created through admin panel
      const authResult = await registerUser(
        email,
        password,
        `${firstName} ${lastName}`,
        phoneNumber,
        'distributor' // Hardcoded - never allow sales_rep role through public registration
      );

      if (!authResult.success || !authResult.user) {
        throw new Error(authResult.error || 'Failed to create user');
      }

      const userId = authResult.user.id;

      // Update user to pending status (not active until approved)
      await connection.query(
        'UPDATE users SET is_active = false WHERE id = ?',
        [userId]
      );

      // Create company with pending approval status
      const companyData: any = {
        name: companyName,
        legal_name: companyName,
        business_license: businessRegistrationCertificate?.name || null,
        company_type: 'distributor',
        approval_status: 'pending',
        created_at: new Date(),
        updated_at: new Date()
      };

      // Add sales rep reference if influenced by one
      if (howDidYouHear === 'sales-rep' && salesRepId) {
        companyData.sales_rep_id = salesRepId;
      }

      const companyResult = await connection.query(
        `INSERT INTO companies SET ?`,
        [companyData]
      );
      const companyId = (companyResult as any).insertId;

      // Create company address
      await connection.query(
        `INSERT INTO company_addresses 
         (company_id, type, name, address_line1, city, state, postal_code, country, is_default, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [companyId, 'primary', 'Primary Location', location, city, county, '00000', country, true]
      );

      // Link user to company
      await connection.query(
        `INSERT INTO user_companies (user_id, company_id, role_in_company, is_primary, created_at, updated_at) 
         VALUES (?, ?, ?, ?, NOW(), NOW())`,
        [userId, companyId, 'owner', true]
      );

      // Create pending approval notification
      await connection.query(
        `INSERT INTO notifications 
         (type, title, message, data, is_read, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          'distributor_registration',
          'New Distributor Registration',
          `New distributor registration from ${companyName} (${firstName} ${lastName})`,
          JSON.stringify({
            user_id: userId,
            company_id: companyId,
            company_name: companyName,
            user_name: `${firstName} ${lastName}`,
            email: email,
            phone: phoneNumber,
            location: `${location}, ${city}, ${county}`,
            region_id: regionId,
            sales_rep_id: salesRepId,
            how_did_you_hear: howDidYouHear,
            influenced_by: howDidYouHear === 'sales-rep' && salesRepId ? salesRepId : null
          }),
          false
        ]
      );

      // Store file references if files were uploaded
      if (businessRegistrationCertificate || nationalIdFront || nationalIdBack) {
        const documents = [];
        
        if (businessRegistrationCertificate) {
          documents.push([
            userId,
            companyId,
            'business_registration',
            businessRegistrationCertificate.name,
            businessRegistrationCertificate.size,
            businessRegistrationCertificate.type
          ]);
        }
        
        if (nationalIdFront) {
          documents.push([
            userId,
            companyId,
            'national_id_front',
            nationalIdFront.name,
            nationalIdFront.size,
            nationalIdFront.type
          ]);
        }
        
        if (nationalIdBack) {
          documents.push([
            userId,
            companyId,
            'national_id_back',
            nationalIdBack.name,
            nationalIdBack.size,
            nationalIdBack.type
          ]);
        }

        if (documents.length > 0) {
          await connection.query(
            `INSERT INTO user_documents 
             (user_id, company_id, document_type, file_name, file_size, mime_type, created_at, updated_at) 
             VALUES ?`,
            [documents.map(doc => [...doc, new Date(), new Date()])]
          );
        }
      }

      return { userId, companyId };
    });

    return NextResponse.json({
      success: true,
      message: 'Registration submitted successfully! Your account is pending admin approval.',
      data: {
        userId: result.userId,
        companyId: result.companyId,
        status: 'pending_approval'
      }
    });

  } catch (error: any) {
    console.error('Registration error:', error);
    
    return NextResponse.json(
      { 
        error: 'An unexpected error occurred during registration. Please try again.',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
