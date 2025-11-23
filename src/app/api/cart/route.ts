import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/lib/mysql';

// Save cart to database
export async function POST(request: NextRequest) {
  try {
    const { userId, items } = await request.json();

    if (!userId || !items) {
      return NextResponse.json({ error: 'Missing userId or items' }, { status: 400 });
    }

    const pool = getPool();
    
    // Check if cart exists for this user
    const [existingCart]: any = await pool.execute(
      'SELECT id FROM carts WHERE user_id = ?',
      [userId]
    );

    const itemsJson = JSON.stringify(items);

    if (existingCart.length > 0) {
      // Update existing cart
      await pool.execute(
        'UPDATE carts SET items = ?, updated_at = NOW() WHERE user_id = ?',
        [itemsJson, userId]
      );
      return NextResponse.json({ success: true, cartId: existingCart[0].id });
    } else {
      // Insert new cart
      const [result]: any = await pool.execute(
        'INSERT INTO carts (user_id, items, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
        [userId, itemsJson]
      );
      return NextResponse.json({ success: true, cartId: result.insertId });
    }
  } catch (error: any) {
    console.error('Error saving cart:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Get cart from database
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    const pool = getPool();
    
    // Get cart for user
    const [cart]: any = await pool.execute(
      'SELECT items FROM carts WHERE user_id = ?',
      [userId]
    );

    if (cart.length === 0) {
      // If no cart exists, return empty cart
      return NextResponse.json({ items: [] });
    }

    // Parse JSON items
    const items = typeof cart[0].items === 'string' 
      ? JSON.parse(cart[0].items) 
      : cart[0].items;

    return NextResponse.json({ items: items || [] });
  } catch (error: any) {
    console.error('Error fetching cart:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Delete cart
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    const pool = getPool();
    
    await pool.execute(
      'DELETE FROM carts WHERE user_id = ?',
      [userId]
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting cart:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}