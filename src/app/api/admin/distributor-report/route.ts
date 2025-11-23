import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';

export async function GET(request: NextRequest) {
  let connection;
  
  try {
    const { searchParams } = new URL(request.url);
    const distributorId = searchParams.get('distributorId');

    if (!distributorId) {
      return NextResponse.json(
        { success: false, error: 'Distributor ID is required' },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();
    console.log('✅ Database connected for distributor report');

    // Get total orders and revenue
    const [summaryRows] = await connection.query(
      `SELECT 
        COUNT(*) as totalOrders,
        COALESCE(SUM(total_amount), 0) as totalRevenue,
        COALESCE(AVG(total_amount), 0) as avgOrderValue
      FROM orders 
      WHERE user_id = ?`,
      [distributorId]
    );

    const summary = summaryRows[0] || {
      totalOrders: 0,
      totalRevenue: 0,
      avgOrderValue: 0
    };

    // Get recent orders (last 10)
    const [ordersRows] = await connection.query(
      `SELECT 
        o.id,
        o.created_at as createdAt,
        o.status,
        o.total_amount as total,
        COUNT(oi.id) as itemCount
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.user_id = ?
      GROUP BY o.id, o.created_at, o.status, o.total_amount
      ORDER BY o.created_at DESC
      LIMIT 10`,
      [distributorId]
    );

    // Get top products
    const [productsRows] = await connection.query(
      `SELECT 
        p.name as productName,
        SUM(oi.quantity) as quantity,
        SUM(oi.quantity * oi.price) as revenue
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      JOIN products p ON oi.product_id = p.id
      WHERE o.user_id = ?
      GROUP BY p.id, p.name
      ORDER BY revenue DESC
      LIMIT 5`,
      [distributorId]
    );

    const reportData = {
      totalOrders: Number(summary.totalOrders) || 0,
      totalRevenue: Number(summary.totalRevenue) || 0,
      avgOrderValue: Number(summary.avgOrderValue) || 0,
      recentOrders: ordersRows || [],
      topProducts: productsRows || []
    };

    console.log('✅ Report generated successfully for distributor:', distributorId);

    return NextResponse.json({
      success: true,
      data: reportData
    });

  } catch (error) {
    console.error('❌ Error generating distributor report:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate report'
      },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
      console.log('✅ Database connection released');
    }
  }
}
