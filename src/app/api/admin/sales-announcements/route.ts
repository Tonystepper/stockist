import { NextRequest, NextResponse } from 'next/server';
import { query, update, insert } from '@/lib/mysql';

// GET - Fetch sales announcements
export async function GET(request: NextRequest) {
  console.log('🔍 Sales announcements API called');

  try {
    console.log('📊 Fetching sales announcements from database...');

    const salesAnnouncements = await query(`
      SELECT * FROM sales_announcements
      WHERE is_active = 1
      ORDER BY created_at DESC
    `);

    console.log(`✅ Found ${salesAnnouncements.length} sales announcements`);

    return NextResponse.json({
      success: true,
      data: salesAnnouncements
    });

  } catch (error) {
    console.error('❌ Error in sales announcements API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sales announcements', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// POST - Create new sales announcement
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('📝 Received sales announcement data:', JSON.stringify(body, null, 2));
    
    const {
      title,
      content,
      type = 'general',
      priority = 'normal',
      targetSalesRepId,
      regionId,
      startsAt,
      expiresAt,
      createdBy
    } = body;

    console.log('📋 Parsed fields:', { title, content, createdBy, regionId, expiresAt });

    if (!title || !content || !createdBy) {
      console.error('❌ Missing required fields:', { title: !!title, content: !!content, createdBy: !!createdBy });
      return NextResponse.json(
        { error: 'Missing required fields: title, content, createdBy' },
        { status: 400 }
      );
    }

    // Convert ISO datetime to MySQL format (YYYY-MM-DD HH:MM:SS)
    const formatDateForMySQL = (isoDate: string | null) => {
      if (!isoDate) return null;
      const date = new Date(isoDate);
      return date.toISOString().slice(0, 19).replace('T', ' ');
    };

    const insertData = {
      title,
      content,
      type,
      priority,
      target_sales_rep_id: targetSalesRepId || null,
      region_id: regionId || null,
      is_active: 1,
      starts_at: formatDateForMySQL(startsAt) || null,
      expires_at: formatDateForMySQL(expiresAt) || null,
      created_by: createdBy
    };
    
    console.log('💾 Inserting into database:', insertData);
    
    const result = await insert('sales_announcements', insertData);

    console.log('✅ Sales announcement created successfully:', result);

    return NextResponse.json({
      success: true,
      data: { id: result }
    });

  } catch (error) {
    console.error('❌ Error creating sales announcement:', error);
    console.error('❌ Error details:', error instanceof Error ? error.message : 'Unknown error');
    console.error('❌ Error stack:', error instanceof Error ? error.stack : '');
    return NextResponse.json(
      { 
        error: 'Failed to create sales announcement',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// PUT - Update sales announcement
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

    // Convert camelCase to snake_case for database
    const dbUpdates: any = {};
    if (updates.title) dbUpdates.title = updates.title;
    if (updates.content) dbUpdates.content = updates.content;
    if (updates.type) dbUpdates.type = updates.type;
    if (updates.priority) dbUpdates.priority = updates.priority;
    if (updates.targetSalesRepId !== undefined) dbUpdates.target_sales_rep_id = updates.targetSalesRepId;
    if (updates.regionId !== undefined) dbUpdates.region_id = updates.regionId;
    if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
    if (updates.startsAt) dbUpdates.starts_at = updates.startsAt;
    if (updates.expiresAt) dbUpdates.expires_at = updates.expiresAt;

    await update(
      'sales_announcements',
      dbUpdates,
      'id = ?',
      [id]
    );

    return NextResponse.json({
      success: true,
      message: 'Sales announcement updated successfully'
    });

  } catch (error) {
    console.error('Error updating sales announcement:', error);
    return NextResponse.json(
      { error: 'Failed to update sales announcement' },
      { status: 500 }
    );
  }
}

// DELETE - Delete sales announcement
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

    await update(
      'sales_announcements',
      { is_active: 0 },
      'id = ?',
      [id]
    );

    return NextResponse.json({
      success: true,
      message: 'Sales announcement deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting sales announcement:', error);
    return NextResponse.json(
      { error: 'Failed to delete sales announcement' },
      { status: 500 }
    );
  }
}