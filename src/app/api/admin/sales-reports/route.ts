import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;
    const statusFilter = searchParams.get('status');
    const ratingFilter = searchParams.get('rating');

    console.log('📊 Fetching sales reports for admin...', { statusFilter, ratingFilter });

    // Build WHERE clause
    const whereConditions: string[] = [];
    
    // If no rating filter is specified, only show unrated reports (NULL or empty)
    // If a rating filter is specified, show only reports with that rating
    if (ratingFilter) {
      whereConditions.push(`sr.admin_rating = '${ratingFilter}'`);
    } else {
      // Show only new/unrated reports in the main list
      whereConditions.push(`(sr.admin_rating IS NULL OR sr.admin_rating = '')`);
    }
    
    if (statusFilter) {
      whereConditions.push(`sr.status = '${statusFilter}'`);
    }
    
    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Fetch reports with joins
    const reportsResult = await query(`
      SELECT 
        sr.id,
        sr.sales_rep_id,
        sr.report_period_start,
        sr.report_period_end,
        sr.status,
        sr.admin_rating,
        sr.total_sales,
        sr.new_customers,
        sr.activities_count,
        sr.challenges,
        sr.achievements,
        sr.next_period_plans,
        sr.submitted_at,
        sr.reviewed_by,
        sr.reviewed_at,
        sr.review_comments,
        sr.created_at,
        sr.updated_at,
        u.full_name as sales_rep_name,
        rep.region_id,
        reg.name as region_name,
        reviewer.full_name as reviewer_name
      FROM sales_reports sr
      LEFT JOIN sales_reps rep ON sr.sales_rep_id = rep.id
      LEFT JOIN users u ON rep.user_id = u.id
      LEFT JOIN regions reg ON rep.region_id = reg.id
      LEFT JOIN users reviewer ON sr.reviewed_by = reviewer.id
      ${whereClause}
      ORDER BY sr.submitted_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `);
    
    console.log(`✅ Query returned ${reportsResult.length} reports`);
    
    // Get total count with same filters
    const countQuery = `SELECT COUNT(*) as total FROM sales_reports sr ${whereClause}`;
    const countResult = await query(countQuery);
    const total = countResult[0]?.total || 0;

    // Transform to match the SalesReport interface
    const reports = reportsResult.map((report: any) => ({
      id: String(report.id),
      salesRepId: String(report.sales_rep_id),
      submittedBy: report.sales_rep_name || 'Unknown',
      reportPeriodStart: report.report_period_start,
      reportPeriodEnd: report.report_period_end,
      frequency: 'weekly' as const, // Default frequency since it's not stored in DB
      salesFigure: parseFloat(report.total_sales) || 0,
      activitiesCompleted: `${report.new_customers || 0} new customers, ${report.activities_count || 0} activities`,
      challengesFaced: report.challenges,
      achievements: report.achievements,
      nextPeriodGoals: report.next_period_plans,
      status: report.status as 'submitted' | 'reviewed' | 'approved' | 'rejected',
      adminFeedback: report.review_comments,
      reviewedBy: report.reviewed_by ? String(report.reviewed_by) : undefined,
      reviewedAt: report.reviewed_at,
      submittedAt: report.submitted_at,
      createdAt: report.created_at,
      updatedAt: report.updated_at,
      periodDisplay: `${formatDate(report.report_period_start)} - ${formatDate(report.report_period_end)}`,
      attachmentCount: 0,
      // Additional fields for display
      salesRepName: report.sales_rep_name,
      regionId: report.region_id ? String(report.region_id) : undefined,
      regionName: report.region_name,
      reviewerName: report.reviewer_name,
      totalSales: parseFloat(report.total_sales) || 0,
      newCustomers: report.new_customers || 0,
      activitiesCount: report.activities_count || 0
    }));
    
    // Helper function to format dates
    function formatDate(dateString: string): string {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    console.log(`✅ Transformed ${reports.length} reports out of ${total} total`);

    return NextResponse.json({
      success: true,
      reports,
      total,
      totalPages: Math.ceil(total / limit),
      page,
      limit
    });
  } catch (error) {
    console.error('❌ Error fetching sales reports:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to fetch sales reports.", 
        details: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : null
      },
      { status: 500 }
    );
  }
}
