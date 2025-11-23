import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/mysql'

// GET /api/admin/sales-reports/[id] - Get single sales report
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reportId = params.id
    console.log('📊 Fetching sales report:', reportId)

    const result = await query(`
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
      WHERE sr.id = ?
    `, [reportId])

    if (!result || result.length === 0) {
      return NextResponse.json(
        { error: 'Sales report not found' },
        { status: 404 }
      )
    }

    // Convert snake_case to camelCase
    const report = {
      id: result[0].id,
      salesRepId: result[0].sales_rep_id,
      reportPeriodStart: result[0].report_period_start,
      reportPeriodEnd: result[0].report_period_end,
      status: result[0].status,
      adminRating: result[0].admin_rating,
      totalSales: result[0].total_sales,
      newCustomers: result[0].new_customers,
      activitiesCount: result[0].activities_count,
      challenges: result[0].challenges,
      achievements: result[0].achievements,
      nextPeriodPlans: result[0].next_period_plans,
      submittedAt: result[0].submitted_at,
      reviewedBy: result[0].reviewed_by,
      reviewedAt: result[0].reviewed_at,
      reviewComments: result[0].review_comments,
      createdAt: result[0].created_at,
      updatedAt: result[0].updated_at,
      salesRepName: result[0].sales_rep_name,
      regionId: result[0].region_id,
      regionName: result[0].region_name,
      reviewerName: result[0].reviewer_name
    }

    return NextResponse.json(report)
  } catch (error) {
    console.error('❌ Error fetching sales report:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sales report' },
      { status: 500 }
    )
  }
}

// PATCH /api/admin/sales-reports/[id] - Update sales report rating and feedback
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reportId = params.id
    const body = await request.json()
    const { adminRating, adminFeedback, reviewedBy } = body

    console.log('📝 Updating sales report:', reportId, { adminRating, reviewedBy })

    // Build update query dynamically
    const updates: string[] = []
    const values: any[] = []

    if (adminRating !== undefined) {
      updates.push('admin_rating = ?')
      values.push(adminRating)
    }

    if (adminFeedback !== undefined) {
      updates.push('review_comments = ?')
      values.push(adminFeedback)
    }

    if (reviewedBy !== undefined) {
      // Find the user ID by name
      const userResult = await query(
        'SELECT id FROM users WHERE full_name = ? LIMIT 1',
        [reviewedBy]
      )
      
      if (userResult && userResult.length > 0) {
        updates.push('reviewed_by = ?')
        values.push(userResult[0].id)
      }
    }

    // Always update reviewed_at timestamp
    updates.push('reviewed_at = NOW()')
    updates.push('updated_at = NOW()')

    if (updates.length === 0) {
      return NextResponse.json(
        { error: 'No valid fields to update' },
        { status: 400 }
      )
    }

    // Add report ID to values
    values.push(reportId)

    const updateQuery = `
      UPDATE sales_reports 
      SET ${updates.join(', ')}
      WHERE id = ?
    `

    await query(updateQuery, values)

    // Fetch updated report
    const updatedResult = await query(`
      SELECT 
        sr.*,
        u.full_name as sales_rep_name,
        reviewer.full_name as reviewer_name
      FROM sales_reports sr
      LEFT JOIN sales_reps rep ON sr.sales_rep_id = rep.id
      LEFT JOIN users u ON rep.user_id = u.id
      LEFT JOIN users reviewer ON sr.reviewed_by = reviewer.id
      WHERE sr.id = ?
    `, [reportId])

    if (!updatedResult || updatedResult.length === 0) {
      return NextResponse.json(
        { error: 'Failed to fetch updated report' },
        { status: 500 }
      )
    }

    console.log('✅ Sales report updated successfully')

    return NextResponse.json({
      success: true,
      report: updatedResult[0]
    })
  } catch (error) {
    console.error('❌ Error updating sales report:', error)
    return NextResponse.json(
      { error: 'Failed to update sales report' },
      { status: 500 }
    )
  }
}
