import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const salesRepId = params.id;
    console.log(`📢 Fetching announcements for sales rep: ${salesRepId}`);

    // Get the sales rep's region
    const salesReps = await query(
      'SELECT region_id FROM sales_reps WHERE id = ?',
      [salesRepId]
    );

    if (!salesReps || salesReps.length === 0) {
      console.log('❌ Sales rep not found');
      return NextResponse.json(
        { error: 'Sales rep not found' },
        { status: 404 }
      );
    }

    const regionId = salesReps[0].region_id;
    console.log(`📍 Sales rep is in region: ${regionId}`);

    // Fetch announcements for this sales rep
    // Include announcements that are:
    // 1. Active
    // 2. Either targeted to all reps (target_sales_rep_id is NULL and region_id is NULL)
    // 3. Or targeted to this specific rep (target_sales_rep_id = salesRepId)
    // 4. Or targeted to this rep's region (region_id = regionId and target_sales_rep_id is NULL)
    // 5. Not expired (expires_at is NULL or expires_at > now)
    const announcements = await query(`
      SELECT 
        id,
        title,
        content,
        type,
        priority,
        target_sales_rep_id,
        region_id,
        starts_at,
        expires_at,
        created_at,
        updated_at
      FROM sales_announcements
      WHERE is_active = 1
        AND (starts_at IS NULL OR starts_at <= NOW())
        AND (expires_at IS NULL OR expires_at > NOW())
        AND (
          (target_sales_rep_id IS NULL AND region_id IS NULL) -- All reps
          OR target_sales_rep_id = ? -- Specific rep
          OR (region_id = ? AND target_sales_rep_id IS NULL) -- Specific region
        )
      ORDER BY 
        CASE priority
          WHEN 'urgent' THEN 1
          WHEN 'high' THEN 2
          WHEN 'normal' THEN 3
          WHEN 'low' THEN 4
          ELSE 5
        END,
        created_at DESC
    `, [salesRepId, regionId]);

    console.log(`✅ Found ${announcements.length} announcements for sales rep`);

    return NextResponse.json({
      success: true,
      data: announcements
    });

  } catch (error) {
    console.error('❌ Error fetching announcements:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch announcements',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
