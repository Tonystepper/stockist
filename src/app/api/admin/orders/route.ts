import { NextResponse } from 'next/server';
import { query } from '@/lib/mysql';
import { Order } from '@/types';

export async function GET() {
  try {
    // Fetch orders with related data from database
    const orders = await query(`
      SELECT 
        o.id,
        o.order_number,
        o.user_id,
        o.status,
        o.total_amount,
        o.discount_amount,
        o.shipping_address,
        o.notes,
        o.payment_method,
        o.created_at,
        o.updated_at,
        c.business_name as company_name,
        u.email as user_email
      FROM orders o
      LEFT JOIN companies c ON o.company_id = c.id
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);

    // If no orders exist, return empty array
    if (!orders || orders.length === 0) {
      console.log('No orders found in database');
      return NextResponse.json({ data: [] });
    }

    // Format the orders for the frontend
    const formattedOrders = orders.map((order: any) => {
      // Safely parse shipping_address
      let shippingAddress = {
        street: 'N/A',
        city: 'N/A',
        country: 'N/A',
        postalCode: 'N/A',
      };
      
      if (order.shipping_address) {
        try {
          if (typeof order.shipping_address === 'string') {
            // Try to parse as JSON
            const parsed = JSON.parse(order.shipping_address);
            // Handle double-stringified JSON
            if (typeof parsed === 'string') {
              shippingAddress = JSON.parse(parsed);
            } else {
              shippingAddress = parsed;
            }
          } else {
            shippingAddress = order.shipping_address;
          }
        } catch (error) {
          // If JSON parsing fails, treat it as a plain string address
          if (typeof order.shipping_address === 'string') {
            shippingAddress = {
              street: order.shipping_address,
              city: 'N/A',
              country: 'N/A',
              postalCode: 'N/A',
            };
          }
          // Silently handle the error - we've set a default
        }
      }

      return {
        id: order.order_number || `ORDER-${order.id}`,
        distributorId: order.company_name || order.user_email || order.user_id,
        createdAt: order.created_at,
        updatedAt: order.updated_at || order.created_at,
        status: order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : 'Pending',
        total: order.total_amount || 0,
        trackingNumber: order.notes?.includes('Tracking Number:') 
          ? order.notes.split('Tracking Number: ')[1]?.split('\n')[0] 
          : undefined,
        items: [],
        shippingAddress,
      };
    });

    console.log(`Returning ${formattedOrders.length} orders from database`);
    return NextResponse.json({ 
      success: true,
      data: formattedOrders 
    });

  } catch (error: any) {
    console.error('Error in orders API:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}