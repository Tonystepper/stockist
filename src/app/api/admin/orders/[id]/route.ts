import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: orderNumber } = await params;
    const body = await request.json();
    const { status, trackingNumber } = body;

    const updates: string[] = [];
    const paramsArr: any[] = [];

    if (status) {
      updates.push('status = ?');
      paramsArr.push(status);
    }
    if (trackingNumber !== undefined) {
      updates.push('tracking_number = ?');
      paramsArr.push(trackingNumber);
    }

    if (updates.length > 0) {
      updates.push('updated_at = NOW()');
      paramsArr.push(orderNumber);
      await query(
        `UPDATE orders SET ${updates.join(', ')} WHERE order_number = ?`,
        paramsArr
      );
    }

    const updatedOrder = await query(
      'SELECT * FROM orders WHERE order_number = ?',
      [orderNumber]
    );

    return NextResponse.json({
      success: true,
      data: updatedOrder[0],
      message: 'Order updated successfully'
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
