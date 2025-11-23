
import { NextRequest, NextResponse } from 'next/server';
import { loginUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Authenticate with MySQL
    const result = await loginUser(email, password);

    if (!result.success || !result.user) {
      return NextResponse.json(
        { error: result.error || 'Invalid email or password' },
        { status: 401 }
      );
    }

    const user = result.user;

    // Map role to permissions
    const isAdmin = user.role === 'admin';
    const isDistributor = user.role === 'distributor';
    
    // Set user info with proper role and permissions
    const userData = {
      id: user.id,
      email: user.email,
      name: user.full_name || user.email?.split('@')[0] || 'User',
      role: isAdmin ? 'Admin' : isDistributor ? 'Distributor User' : 'Sales Rep',
      permissions: isAdmin ? {
        canViewProducts: true,
        canPlaceOrders: true,
        canViewReports: true,
        canManageUsers: true,
        canManageProducts: true,
        canManageOrders: true,
        canAccessAdmin: true,
      } : isDistributor ? {
        canViewProducts: true,
        canPlaceOrders: true,
        canViewReports: true,
        canManageUsers: false,
        canManageProducts: false,
        canManageOrders: false,
        canAccessAdmin: false,
      } : {
        canViewProducts: true,
        canPlaceOrders: true,
        canViewReports: true,
        canManageUsers: false,
        canManageProducts: false,
        canManageOrders: false,
        canAccessAdmin: false,
      },
      token: result.token
    };

    // Return user info with JWT token
    return NextResponse.json({
      success: true,
      message: 'Login successful',
      user: userData
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during login' },
      { status: 500 }
    );
  }
}