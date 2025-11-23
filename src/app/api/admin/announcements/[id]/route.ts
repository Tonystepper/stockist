import { NextRequest, NextResponse } from 'next/server';
import { query, update as updateRecord, deleteFrom } from '@/lib/mysql';

// GET /api/admin/announcements/[id] - Get single announcement
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const announcements = await query<any>(
      `SELECT a.*, 
              u.full_name as created_by_name
       FROM announcements a
       LEFT JOIN users u ON a.created_by = u.id
       WHERE a.id = ?`,
      [id]
    );

    if (!announcements || announcements.length === 0) {
      return NextResponse.json(
        { error: 'Announcement not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(announcements[0]);
  } catch (error) {
    console.error('Error fetching announcement:', error);
    return NextResponse.json(
      { error: 'Failed to fetch announcement' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/announcements/[id] - Update announcement
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const announcementData = await request.json();

    const {
      title,
      content,
      priority,
      targetAudience,
      isActive,
      expiresAt,
    } = announcementData;

    // Format datetime for MySQL
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const expiresAtFormatted = expiresAt 
      ? new Date(expiresAt).toISOString().slice(0, 19).replace('T', ' ')
      : null;

    const updateData: any = {
      title,
      content,
      priority,
      target_audience: targetAudience,
      is_active: isActive ? 1 : 0,
      expires_at: expiresAtFormatted,
      updated_at: now,
    };

    await updateRecord('announcements', updateData, 'id = ?', [parseInt(id)]);

    // Fetch updated announcement
    const updatedAnnouncement = await query<any>(
      `SELECT a.*, 
              u.full_name as created_by_name
       FROM announcements a
       LEFT JOIN users u ON a.created_by = u.id
       WHERE a.id = ?`,
      [id]
    );

    return NextResponse.json(updatedAnnouncement[0]);
  } catch (error) {
    console.error('Error updating announcement:', error);
    return NextResponse.json(
      { error: 'Failed to update announcement' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/announcements/[id] - Delete announcement
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await deleteFrom('announcements', 'id = ?', [parseInt(id)]);

    return NextResponse.json({ 
      success: true,
      message: 'Announcement deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting announcement:', error);
    return NextResponse.json(
      { error: 'Failed to delete announcement' },
      { status: 500 }
    );
  }
}
