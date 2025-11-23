import { NextRequest, NextResponse } from 'next/server'
import { query, insert } from '@/lib/mysql'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const targetGroup = searchParams.get('targetGroup') || 'distributors'
    const userRole = searchParams.get('userRole')

    // Determine which table to query based on user role
    const table = userRole === 'sales' ? 'sales_announcements' : 'announcements';
    const targetCondition = userRole === 'sales' ? '' : ` AND target_audience = '${targetGroup}'`;

    let sql = `
      SELECT * FROM ${table}
      WHERE is_active = true 
      AND (expires_at IS NULL OR expires_at > NOW())
      ${targetCondition}
      ORDER BY priority DESC, created_at DESC
    `;

    const announcements = await query(sql);

    return NextResponse.json({
      success: true,
      announcements,
      source: 'mysql'
    });

  } catch (error) {
    console.error('Error fetching announcements:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch announcements' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const announcementData = await request.json()

    if (!announcementData.title || !announcementData.content) {
      return NextResponse.json(
        { success: false, error: 'Title and content are required' },
        { status: 400 }
      )
    }

    // Get admin user ID (default to 1 for admin)
    const createdBy = announcementData.createdBy || 1;

    // Format dates for MySQL
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const expiresAt = announcementData.expiresAt 
      ? new Date(announcementData.expiresAt).toISOString().slice(0, 19).replace('T', ' ')
      : null;

    // Determine which table to use based on target audience
    const targetAudience = announcementData.targetAudience || 'distributors';
    const isSalesAnnouncement = targetAudience === 'sales' || announcementData.isSalesAnnouncement;

    let announcementId;
    let table;

    if (isSalesAnnouncement) {
      // Insert into sales_announcements table
      table = 'sales_announcements';
      announcementId = await insert(table, {
        title: announcementData.title,
        content: announcementData.content,
        type: announcementData.type || 'general',
        priority: announcementData.priority || 'medium',
        target_sales_rep_id: announcementData.targetSalesRepId || null,
        region_id: announcementData.regionId || null,
        is_active: announcementData.isActive !== false,
        starts_at: announcementData.startsAt || null,
        expires_at: expiresAt,
        created_by: createdBy,
        created_at: now,
        updated_at: now
      });
    } else {
      // Insert into announcements table (for distributors)
      table = 'announcements';
      announcementId = await insert(table, {
        title: announcementData.title,
        content: announcementData.content,
        priority: announcementData.priority || 'medium',
        target_audience: 'distributors',
        is_active: announcementData.isActive !== false,
        expires_at: expiresAt,
        created_by: createdBy,
        created_at: now,
        updated_at: now
      });
    }

    const [newAnnouncement] = await query(
      `SELECT * FROM ${table} WHERE id = ?`,
      [announcementId]
    );

    return NextResponse.json({
      success: true,
      announcement: newAnnouncement,
      message: `${isSalesAnnouncement ? 'Sales' : 'Distributor'} announcement created successfully`,
      source: 'mysql'
    });

  } catch (error) {
    console.error('Error creating announcement:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to create announcement',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}