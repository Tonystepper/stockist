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

    // Authenticate with custom auth system
    const authResult = await loginUser(email, password);

    if (!authResult.user) {
      return NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      );
    }

    // Determine permissions based on role
    const permissions = {
      admin: {
        canViewProducts: true,
        canPlaceOrders: true,
        canViewReports: true,
        canManageUsers: true,
        canManageProducts: true,
        canManageOrders: true,
        canAccessAdmin: true,
      },
      distributor: {
        canViewProducts: true,
        canPlaceOrders: true,
        canViewReports: true,
        canManageUsers: false,
        canManageProducts: false,
        canManageOrders: false,
        canAccessAdmin: false,
      },
      sales_rep: {
        canViewProducts: true,
        canPlaceOrders: true,
        canViewReports: true,
        canManageUsers: false,
        canManageProducts: false,
        canManageOrders: false,
        canAccessAdmin: false,
      }
    };

    const userPermissions = permissions[authResult.user.role as keyof typeof permissions] || permissions.sales_rep;

    // Return user info with token
    return NextResponse.json({
      success: true,
      message: 'Login successful',
      user: {
        id: authResult.user.id,
        email: authResult.user.email,
        name: authResult.user.full_name || authResult.user.email.split('@')[0],
        role: authResult.user.role === 'admin' ? 'Admin' : 
              authResult.user.role === 'distributor' ? 'Distributor User' : 'Sales Rep',
        permissions: userPermissions
      },
      token: authResult.token,
      expiresAt: authResult.expiresAt
    });

  } catch (error: any) {
    console.error('Login error:', error);
    
    // Handle specific error messages
    if (error.message.includes('Invalid email or password')) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }
    
    if (error.message.includes('deactivated')) {
      return NextResponse.json(
        { error: 'Your account has been deactivated. Please contact support.' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: 'Login failed. Please try again.' },
      { status: 500 }
    );
  }
}
