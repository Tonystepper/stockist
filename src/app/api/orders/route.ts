import { NextRequest, NextResponse } from 'next/server'
import { getPool, query } from '@/lib/mysql' // Use getPool and query
import { CartItem } from '@/types/pricing'

// Submit a new order
export async function POST(request: NextRequest) {
  const orderNumber = `WO-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
  let connection: import('mysql2/promise').PoolConnection | null = null;

  try {
    const body = await request.json()
    const { 
      distributorId, 
      items, 
      total, 
      shippingAddress, 
      notes, 
      paymentMethod,
      discountAmount 
    } = body

    console.log('Received order request:', { distributorId, total, itemsCount: items?.length });

    // Validate required fields
    if (!distributorId || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: distributorId and items are required' },
        { status: 400 }
      )
    }

    if (total === undefined || total <= 0) {
      return NextResponse.json(
        { error: 'Total must be greater than 0' },
        { status: 400 }
      )
    }

    connection = await getPool().getConnection();
    await connection.beginTransaction();

    try {
      // Get company ID for the distributor
      const [userCompanies]: any = await connection.execute(
        'SELECT company_id FROM user_companies WHERE user_id = ? LIMIT 1',
        [distributorId]
      );
      const companyId = userCompanies.length > 0 ? userCompanies[0].company_id : null;

      // Create order with 'pending' status
      const shippingAddressJson = JSON.stringify(
        typeof shippingAddress === 'string' 
          ? { street: shippingAddress } 
          : (shippingAddress || { street: 'Default Shipping Address' })
      );

      const [orderResult] = await connection.execute(
        `INSERT INTO orders 
         (order_number, user_id, company_id, status, subtotal, tax_amount, 
          shipping_amount, discount_amount, total_amount, 
          shipping_address, notes, payment_method, payment_status, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          orderNumber,
          distributorId,
          companyId,
          'pending',
          total,
          0, // tax_amount
          0, // shipping_amount
          discountAmount || 0,
          total,
          shippingAddressJson,
          notes || null,
          paymentMethod || 'pending',
          'pending'
        ]
      );
      const orderId = (orderResult as any).insertId;

      // Create order items
      if (items.length > 0) {
        for (const item of items) {
          const itemSubtotal = item.quantity * item.price;
          await connection.execute(
            `INSERT INTO order_items 
             (order_id, product_id, product_name, product_sku, quantity, unit_price, subtotal, discount_amount, tax_amount, total_amount) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              orderId,
              item.productId || null,
              item.productName || 'Unknown Product',
              null, // product_sku
              item.quantity,
              item.price,
              itemSubtotal,
              0, // discount_amount
              0, // tax_amount
              itemSubtotal
            ]
          );
        }
      }
      
      await connection.commit();

      const successResponse = { 
        success: true, 
        order: {
          id: orderNumber,
          orderId: orderId,
          status: 'pending',
          total: total
        },
        message: 'Order submitted successfully!' 
      };
      
      console.log('✅ SUCCESS - Returning order success response:', successResponse);
      return NextResponse.json(successResponse);

    } catch (dbError: any) {
      if (connection) await connection.rollback();
      
      console.error('❌ DATABASE ERROR - Caught in transaction:', dbError);
      
      let errorDetails: any = {};
      if (dbError instanceof Error) {
        errorDetails = {
          message: dbError.message,
          stack: dbError.stack,
          code: (dbError as any).code,
          sqlMessage: (dbError as any).sqlMessage,
          errno: (dbError as any).errno,
          sql: (dbError as any).sql
        };
      } else {
        errorDetails = { raw: dbError };
      }

      console.error('FALLBACK - Database error during order creation:', {
        orderNumber,
        error: errorDetails,
        orderData: { distributorId, total, itemsCount: items?.length }
      });

      const errorResponse = {
        error: 'Failed to save order to database',
        details: errorDetails,
        orderNumber: orderNumber,
        timestamp: new Date().toISOString()
      };
      
      console.log('❌ ERROR RESPONSE:', JSON.stringify(errorResponse, null, 2));
      return NextResponse.json(errorResponse, { status: 500 });
    }

  } catch (error: any) {
    // This catches errors from request.json() or other general processing
    console.error('❌ OUTER ERROR - Error processing order request:', error);
    
    const errorResponse = {
      error: 'Failed to process order',
      details: error.message || String(error),
      stack: error.stack,
      timestamp: new Date().toISOString()
    };
    
    console.log('❌ OUTER ERROR RESPONSE:', JSON.stringify(errorResponse, null, 2));
    return NextResponse.json(errorResponse, { status: 500 });
  } finally {
    if (connection) {
      console.log('🔄 Releasing database connection');
      connection.release();
    }
  }
}

// Get all orders (with optional filtering)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const distributorId = searchParams.get('distributorId')
    const status = searchParams.get('status') as any
    const statsOnly = searchParams.get('stats') === 'true'

    // Return stats only if requested
    if (statsOnly) {
      const ordersCount = await query(
        'SELECT total_amount FROM orders'
      );
      
      const stats = {
        totalOrders: ordersCount.length,
        totalRevenue: ordersCount.reduce((sum: number, order: any) => sum + (order.total_amount || 0), 0)
      };
      return NextResponse.json({ stats });
    }

    let sql = `
      SELECT 
        o.id,
        o.order_number,
        o.created_at,
        o.total_amount,
        c.business_name as company_name,
        os.name as status_name
      FROM orders o
      LEFT JOIN companies c ON o.company_id = c.id
      LEFT JOIN order_statuses os ON o.status_id = os.id
    `;
    
    const params: any[] = [];
    const conditions: string[] = [];

    // Filter by distributor if specified
    if (distributorId) {
      conditions.push('o.user_id = ?');
      params.push(distributorId);
    }

    // Filter by status if specified
    if (status && ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      conditions.push('os.name = ?');
      params.push(status);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY o.created_at DESC';

    const orders = await query(sql, params);

    // Format the orders to match expected structure
    const formattedOrders = orders.map((order: any) => ({
      id: order.order_number,
      distributorId: order.company_name || 'N/A',
      orderDate: order.created_at,
      total: order.total_amount,
      status: order.status_name || 'pending'
    }));

    return NextResponse.json({ orders: formattedOrders });

  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

