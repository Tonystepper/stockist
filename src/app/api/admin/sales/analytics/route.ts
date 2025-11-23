import { NextResponse } from 'next/server'
import { query } from '@/lib/mysql'

export async function GET() {
  try {
    // Get all active sales reps with their performance data
    const salesReps: any[] = await query(`
      SELECT 
        sr.id as rep_id,
        sr.user_id,
        sr.region_id,
        sr.commission_rate,
        sr.is_active,
        u.email,
        u.full_name,
        u.phone,
        r.name as region
      FROM sales_reps sr
      LEFT JOIN users u ON sr.user_id = u.id
      LEFT JOIN regions r ON sr.region_id = r.id
      WHERE sr.is_active = TRUE
    `)

    // Enrich each sales rep with their performance data
    const enrichedData = await Promise.all(
      salesReps.map(async (rep) => {
        // Get sales data from orders of companies assigned to this sales rep
        const salesData: any[] = await query(`
          SELECT
            COALESCE(SUM(CASE 
              WHEN MONTH(o.created_at) = MONTH(CURRENT_DATE()) 
              AND YEAR(o.created_at) = YEAR(CURRENT_DATE()) 
              THEN o.total_amount 
              ELSE 0 
            END), 0) as current_month_sales,
            COALESCE(SUM(CASE 
              WHEN QUARTER(o.created_at) = QUARTER(CURRENT_DATE()) 
              AND YEAR(o.created_at) = YEAR(CURRENT_DATE()) 
              THEN o.total_amount 
              ELSE 0 
            END), 0) as current_quarter_sales,
            COALESCE(SUM(CASE 
              WHEN YEAR(o.created_at) = YEAR(CURRENT_DATE()) 
              THEN o.total_amount 
              ELSE 0 
            END), 0) as current_year_sales,
            COALESCE(SUM(o.total_amount), 0) as total_lifetime_sales,
            COUNT(o.id) as total_transactions,
            MAX(o.created_at) as last_sale_date
          FROM orders o
          INNER JOIN users u ON o.user_id = u.id
          INNER JOIN companies c ON u.email = c.email
          WHERE c.sales_rep_id = ?
          AND o.status != 'cancelled'
        `, [rep.rep_id])

        // Get targets for this rep
        const targets: any[] = await query(`
          SELECT
            COALESCE(SUM(CASE WHEN period_type = 'monthly' THEN target_amount ELSE 0 END), 0) as monthly_target,
            COALESCE(SUM(CASE WHEN period_type = 'quarterly' THEN target_amount ELSE 0 END), 0) as quarterly_target,
            COALESCE(SUM(CASE WHEN period_type = 'annual' THEN target_amount ELSE 0 END), 0) as annual_target
          FROM sales_targets
          WHERE sales_rep_id = ?
        `, [rep.rep_id])

        // Get total companies assigned
        const companyCount: any[] = await query(`
          SELECT COUNT(*) as total_companies
          FROM companies
          WHERE sales_rep_id = ?
        `, [rep.rep_id])

        // Calculate commission based on total lifetime sales and commission rate
        const totalLifetimeSales = parseFloat(salesData[0]?.total_lifetime_sales || 0)
        const commissionRate = parseFloat(rep.commission_rate || 0)
        const totalCommissionEarned = totalLifetimeSales * (commissionRate / 100)

        return {
          ...rep,
          ...salesData[0],
          monthly_target: targets[0]?.monthly_target || 0,
          quarterly_target: targets[0]?.quarterly_target || 0,
          annual_target: targets[0]?.annual_target || 0,
          total_companies: companyCount[0]?.total_companies || 0,
          total_commission_earned: totalCommissionEarned,
          status: rep.is_active ? 'active' : 'inactive'
        }
      })
    )

    // Sort by current month sales descending
    enrichedData.sort((a, b) => b.current_month_sales - a.current_month_sales)

    // Calculate summary analytics
    const summary = {
      totalSalesReps: enrichedData.length,
      totalSales: enrichedData.reduce((sum, rep) => sum + parseFloat(rep.current_month_sales || 0), 0),
      totalCommissions: enrichedData.reduce((sum, rep) => sum + parseFloat(rep.total_commission_earned || 0), 0),
      averageMonthlyPerformance: enrichedData.length > 0 
        ? enrichedData.reduce((sum, rep) => sum + parseFloat(rep.current_month_sales || 0), 0) / enrichedData.length 
        : 0
    }

    return NextResponse.json({
      success: true,
      data: enrichedData,
      summary
    })
  } catch (error: any) {
    console.error('Error fetching sales analytics:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch sales analytics' },
      { status: 500 }
    )
  }
}
