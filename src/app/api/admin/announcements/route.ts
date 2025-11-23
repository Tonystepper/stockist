import { NextRequest, NextResponse } from 'next/server';
import { query, insert, update } from '@/lib/mysql';

// GET - Fetch announcements for distributors
export async function GET() {
  try {
    console.log('📢 Fetching announcements for distributors');

    const announcements = await query(`
      SELECT * FROM announcements 
      WHERE is_active = 1 
      AND target_audience = 'distributors'
      ORDER BY created_at DESC
    `);

    console.log(`✅ Found ${announcements.length} distributor announcements`);

    return NextResponse.json({
      success: true,
      data: announcements || []
    });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    return NextResponse.json({
      success: true,
      data: []
    });
  }
}

// POST - Create new distributor announcement
export async function POST(request: NextRequest) {
  try {
    const announcementData = await request.json();

    if (!announcementData.title || !announcementData.content) {
      return NextResponse.json(
        { success: false, error: 'Title and content are required' },
        { status: 400 }
      );
    }

    console.log('📢 Creating new distributor announcement:', announcementData.title);

    // Get admin user ID (default to 1 for admin)
    const createdBy = announcementData.createdBy || 1;

    // Format dates for MySQL
    const now = new Date();
    const expiresAt = announcementData.expiryDate 
      ? new Date(announcementData.expiryDate)
      : null;

    const announcementId = await insert('announcements', {
      title: announcementData.title,
      content: announcementData.content,
      type: announcementData.type || 'general',
      priority: announcementData.priority || 'normal',
      target_audience: 'distributors',
      region_id: announcementData.targetRegionId || null,
      is_active: 1,
      starts_at: null,
      expires_at: expiresAt,
      created_by: createdBy
    });

    console.log(`✅ Created distributor announcement with ID: ${announcementId}`);

    const [newAnnouncement] = await query(
      'SELECT * FROM announcements WHERE id = ?',
      [announcementId]
    );

    return NextResponse.json({
      success: true,
      data: newAnnouncement,
      message: 'Distributor announcement created successfully'
    });

  } catch (error) {
    console.error('❌ Error creating distributor announcement:', error);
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

// PUT - Update distributor announcement
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Missing announcement ID' },
        { status: 400 }
      );
    }

    console.log('📢 Updating distributor announcement ID:', id);

    // Convert camelCase to snake_case for database
    const dbUpdates: any = {};
    if (updates.title) dbUpdates.title = updates.title;
    if (updates.content) dbUpdates.content = updates.content;
    if (updates.type) dbUpdates.type = updates.type;
    if (updates.priority) dbUpdates.priority = updates.priority;
    if (updates.targetRegionId !== undefined) dbUpdates.region_id = updates.targetRegionId;
    if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
    if (updates.expiryDate) dbUpdates.expires_at = new Date(updates.expiryDate);

    await update(
      'announcements',
      dbUpdates,
      'id = ?',
      [id]
    );

    console.log(`✅ Updated distributor announcement ID: ${id}`);

    return NextResponse.json({
      success: true,
      message: 'Distributor announcement updated successfully'
    });

  } catch (error) {
    console.error('❌ Error updating distributor announcement:', error);
    return NextResponse.json(
      { error: 'Failed to update announcement' },
      { status: 500 }
    );
  }
}

// DELETE - Soft delete distributor announcement
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Missing announcement ID' },
        { status: 400 }
      );
    }

    console.log('📢 Deleting distributor announcement ID:', id);

    await update(
      'announcements',
      { is_active: 0 },
      'id = ?',
      [id]
    );

    console.log(`✅ Deleted distributor announcement ID: ${id}`);

    return NextResponse.json({
      success: true,
      message: 'Distributor announcement deleted successfully'
    });

  } catch (error) {
    console.error('❌ Error deleting distributor announcement:', error);
    return NextResponse.json(
      { error: 'Failed to delete announcement' },
      { status: 500 }
    );
  }
}
