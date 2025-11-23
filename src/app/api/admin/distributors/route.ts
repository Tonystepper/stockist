import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

// GET - Fetch approved distributors
export async function GET(request: NextRequest) {
  try {
    // Fetch approved companies with user and address details
    const distributors = await query(`
      SELECT 
        c.id,
        c.business_name,
        c.approval_status,
        c.approved_at,
        c.created_at,
        u.id as user_id,
        u.email,
        u.full_name,
        u.phone,
        ca.street_address,
        ca.city,
        ca.state_province,
        ca.country
      FROM companies c
      INNER JOIN user_companies uc ON c.id = uc.company_id
      INNER JOIN users u ON uc.user_id = u.id
      LEFT JOIN company_addresses ca ON c.id = ca.company_id AND ca.is_default = 1
      WHERE c.approval_status = 'approved'
      ORDER BY c.approved_at DESC
    `);

    // Transform data for frontend
    const formattedDistributors = distributors.map((company: any) => ({
      id: company.id,
      user_id: company.user_id,
      company_id: company.id,
      companyName: company.business_name,
      contactName: company.full_name || '',
      email: company.email,
      phone: company.phone,
      location: company.street_address 
        ? `${company.street_address}, ${company.city}, ${company.state_province}` 
        : '',
      approvedAt: company.approved_at,
      approvedBy: 'Admin User',
      status: 'approved'
    }));

    return NextResponse.json({
      success: true,
      data: formattedDistributors
    });

  } catch (error) {
    console.error('Error in approved distributors API:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}