import { NextRequest, NextResponse } from 'next/server';
import { query, insert } from '@/lib/mysql';

// GET - Fetch sales rep's reports
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const salesRepId = params.id;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    console.log('📄 Fetching reports for sales rep:', salesRepId);

    let sql = `
      SELECT 
        sr.*,
        u.full_name as reviewer_name
      FROM sales_reports sr
      LEFT JOIN users u ON sr.reviewed_by = u.id
      WHERE sr.sales_rep_id = ?
    `;
    const queryParams: any[] = [salesRepId];

    if (status) {
      sql += ' AND sr.status = ?';
      queryParams.push(status);
    }

    sql += ' ORDER BY sr.created_at DESC';

    const reports = await query(sql, queryParams);

    console.log(`✅ Found ${reports.length} reports`);

    return NextResponse.json({
      success: true,
      data: reports
    });

  } catch (error) {
    console.error('❌ Error fetching sales reports:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch sales reports',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

// POST - Submit a new sales report
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const salesRepId = params.id;
    const body = await request.json();

    const {
      reportPeriodStart,
      reportPeriodEnd,
      totalSales,
      newCustomers,
      activitiesCount,
      challenges,
      achievements,
      nextPeriodPlans,
      status = 'submitted'
    } = body;

    // Validate required fields
    if (!reportPeriodStart || !reportPeriodEnd) {
      return NextResponse.json(
        { error: 'Report period start and end dates are required' },
        { status: 400 }
      );
    }

    // Convert ISO dates to MySQL format
    const formatDateForMySQL = (isoDate: string) => {
      const date = new Date(isoDate);
      return date.toISOString().slice(0, 10); // YYYY-MM-DD
    };

    const reportData = {
      sales_rep_id: salesRepId,
      report_period_start: formatDateForMySQL(reportPeriodStart),
      report_period_end: formatDateForMySQL(reportPeriodEnd),
      status: status,
      total_sales: totalSales || 0,
      new_customers: newCustomers || 0,
      activities_count: activitiesCount || 0,
      challenges: challenges || null,
      achievements: achievements || null,
      next_period_plans: nextPeriodPlans || null,
      submitted_at: status === 'submitted' ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null
    };

    console.log('📝 Creating sales report:', reportData);
    const reportId = await insert('sales_reports', reportData);
    console.log('✅ Report created with ID:', reportId);

    return NextResponse.json({
      success: true,
      data: { id: reportId }
    });

  } catch (error) {
    console.error('❌ Error creating sales report:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to create sales report',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
