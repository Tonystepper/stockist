import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const salesRepId = params.id;

    // Get sales rep details with user info
    const salesReps = await query(`
      SELECT sr.*, u.full_name, r.name as region_name
      FROM sales_reps sr
      LEFT JOIN users u ON sr.user_id = u.id
      LEFT JOIN regions r ON sr.region_id = r.id
      WHERE sr.id = ?
    `, [salesRepId]);

    if (!salesReps || salesReps.length === 0) {
      return NextResponse.json(
        { error: 'Sales rep not found' },
        { status: 404 }
      );
    }

    const salesRep = salesReps[0];

    // For now, return mock dashboard data that matches the interface
    // In a real implementation, this would aggregate actual sales data
    const dashboardData = {
      profile: {
        id: salesRep.id.toString(),
        userId: salesRep.user_id.toString(),
        employeeId: salesRep.employee_id?.toString(),
        regionId: salesRep.region_id?.toString(),
        managerId: salesRep.manager_id?.toString(),
        commissionRate: parseFloat(salesRep.commission_rate || '0'),
        monthlyTarget: parseFloat(salesRep.monthly_target || '0'),
        quarterlyTarget: parseFloat(salesRep.quarterly_target || '0'),
        annualTarget: parseFloat(salesRep.annual_target || '0'),
        isActive: salesRep.is_active === 1,
        hireDate: salesRep.hire_date?.toISOString(),
        terminationDate: salesRep.termination_date?.toISOString(),
        notes: salesRep.notes,
        createdAt: salesRep.created_at?.toISOString(),
        updatedAt: salesRep.updated_at?.toISOString(),
        // Joined data
        email: salesRep.email,
        fullName: salesRep.full_name,
        phone: salesRep.phone,
        regionName: salesRep.region_name
      },
      pendingTasks: [], // Would fetch from tasks table
      recentReports: [], // Would fetch from reports table
      currentTargets: {
        monthly: parseFloat(salesRep.monthly_target || '0'),
        quarterly: parseFloat(salesRep.quarterly_target || '0'),
        annual: parseFloat(salesRep.annual_target || '0')
      },
      currentPerformance: {
        monthly: 0, // Would calculate from orders
        quarterly: 0,
        annual: 0,
        completion: {
          monthly: 0, // Percentage of target achieved
          quarterly: 0,
          annual: 0
        }
      },
      unreadUpdates: [], // Would fetch from updates table
      recentContent: [], // Would fetch from content table
      upcomingDeadlines: [] // Would fetch from tasks with deadlines
    };

    return NextResponse.json(dashboardData);

  } catch (error) {
    console.error('Error fetching sales rep dashboard:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}