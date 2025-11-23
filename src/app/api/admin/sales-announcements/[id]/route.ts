import { NextRequest, NextResponse } from 'next/server';
import { query, update } from '@/lib/mysql';

// GET - Fetch single sales announcement
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    console.log(`🔍 Fetching sales announcement with ID: ${id}`);

    const announcements = await query(
      'SELECT * FROM sales_announcements WHERE id = ? AND is_active = 1',
      [id]
    );

    if (!announcements || announcements.length === 0) {
      return NextResponse.json(
        { error: 'Sales announcement not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: announcements[0]
    });

  } catch (error) {
    console.error('❌ Error fetching sales announcement:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sales announcement', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// PUT - Update sales announcement
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const body = await request.json();
    console.log(`📝 Updating sales announcement ${id}:`, JSON.stringify(body, null, 2));

    const {
      title,
      content,
      type,
      priority,
      targetSalesRepId,
      regionId,
      startsAt,
      expiresAt
    } = body;

    // Convert ISO datetime to MySQL format (YYYY-MM-DD HH:MM:SS)
    const formatDateForMySQL = (isoDate: string | null | undefined) => {
      if (!isoDate) return null;
      const date = new Date(isoDate);
      return date.toISOString().slice(0, 19).replace('T', ' ');
    };

    // Build update object with only provided fields
    const dbUpdates: any = {};
    if (title !== undefined) dbUpdates.title = title;
    if (content !== undefined) dbUpdates.content = content;
    if (type !== undefined) dbUpdates.type = type;
    if (priority !== undefined) dbUpdates.priority = priority;
    if (targetSalesRepId !== undefined) dbUpdates.target_sales_rep_id = targetSalesRepId;
    if (regionId !== undefined) dbUpdates.region_id = regionId;
    if (startsAt !== undefined) dbUpdates.starts_at = formatDateForMySQL(startsAt);
    if (expiresAt !== undefined) dbUpdates.expires_at = formatDateForMySQL(expiresAt);

    console.log('💾 Database updates:', dbUpdates);

    const result = await update(
      'sales_announcements',
      dbUpdates,
      'id = ?',
      [id]
    );

    console.log('✅ Sales announcement updated successfully:', result);

    return NextResponse.json({
      success: true,
      data: { id, updated: result }
    });

  } catch (error) {
    console.error('❌ Error updating sales announcement:', error);
    console.error('❌ Error details:', error instanceof Error ? error.message : 'Unknown error');
    console.error('❌ Error stack:', error instanceof Error ? error.stack : '');
    return NextResponse.json(
      { error: 'Failed to update sales announcement', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// DELETE - Soft delete sales announcement
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    console.log(`🗑️ Soft deleting sales announcement: ${id}`);

    const result = await update(
      'sales_announcements',
      { is_active: 0 },
      'id = ?',
      [id]
    );

    console.log('✅ Sales announcement deleted successfully');

    return NextResponse.json({
      success: true,
      data: { id, deleted: result }
    });

  } catch (error) {
    console.error('❌ Error deleting sales announcement:', error);
    return NextResponse.json(
      { error: 'Failed to delete sales announcement', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
