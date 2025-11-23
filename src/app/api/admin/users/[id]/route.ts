import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    let users;
    if (!isNaN(Number(id))) {
      users = await query(
        `SELECT id, email, full_name, phone, role, is_active, created_at, updated_at
         FROM users
         WHERE id = ?`,
        [id]
      );
    } else {
      users = await query(
        `SELECT id, email, full_name, phone, role, is_active, created_at, updated_at
         FROM users
         WHERE email = ?`,
        [id]
      );
    }

    if (!users || users.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

  return NextResponse.json({ success: true, user: users[0] });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userData = await request.json();
    const { email, full_name, phone, role, is_active } = userData;

    if (email) {
      const existingUser = await query(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, id]
      );
      if (existingUser.length > 0) {
        return NextResponse.json(
          { error: 'Email already exists' },
          { status: 400 }
        );
      }
    }

    const updates: string[] = [];
    const params_arr: any[] = [];

    if (email) {
      updates.push('email = ?');
      params_arr.push(email);
    }
    if (full_name) {
      updates.push('full_name = ?');
      params_arr.push(full_name);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      params_arr.push(phone);
    }
    if (role) {
      updates.push('role = ?');
      params_arr.push(role);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      params_arr.push(is_active ? 1 : 0);
    }

    if (updates.length > 0) {
      updates.push('updated_at = NOW()');
      params_arr.push(id);
      await query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
        params_arr
      );
    }

    const updatedUser = await query(
      `SELECT id, email, full_name, phone, role, is_active, created_at, updated_at
       FROM users
       WHERE id = ?`,
      [id]
    );

    return NextResponse.json(updatedUser[0]);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
