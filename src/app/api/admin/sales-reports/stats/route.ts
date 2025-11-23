import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET() {
  try {
    const result = await query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN (admin_rating IS NULL OR admin_rating = '') THEN 1 ELSE 0 END) as processing,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END) as submitted,
        SUM(CASE WHEN admin_rating = 'rejected' THEN 1 ELSE 0 END) as rating_rejected,
        SUM(CASE WHEN admin_rating = 'not-satisfied' THEN 1 ELSE 0 END) as not_satisfied,
        SUM(CASE WHEN admin_rating = 'satisfied' THEN 1 ELSE 0 END) as satisfied,
        SUM(CASE WHEN admin_rating = 'well-done' THEN 1 ELSE 0 END) as well_done
      FROM sales_reports
    `);

    const stats = {
      total: 0,
      processing: 0,
      byStatus: {
        submitted: 0,
        pending: 0,
        approved: 0,
        rejected: 0
      },
      byRating: {
        rejected: 0,
        'not-satisfied': 0,
        satisfied: 0,
        'well-done': 0
      },
      totalReports: 0,
      totalSales: 0,
      avgSales: 0
    };

    if (result && result[0]) {
      stats.total = result[0].total || 0;
      stats.processing = result[0].processing || 0;
      stats.totalReports = result[0].total || 0;
      stats.byStatus.submitted = result[0].submitted || 0;
      stats.byStatus.pending = result[0].pending || 0;
      stats.byStatus.approved = result[0].approved || 0;
      stats.byStatus.rejected = result[0].rejected || 0;
      stats.byRating.rejected = result[0].rating_rejected || 0;
      stats.byRating['not-satisfied'] = result[0].not_satisfied || 0;
      stats.byRating.satisfied = result[0].satisfied || 0;
      stats.byRating['well-done'] = result[0].well_done || 0;
    }

    return NextResponse.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching sales report stats:', error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch stats." },
      { status: 500 }
    );
  }
}
