import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

// GET - Fetch a single region by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const regionId = params.id;
    console.log('📍 Fetching region:', regionId);

    const regions = await query<any>(
      'SELECT * FROM regions WHERE id = ?',
      [regionId]
    );

    if (regions.length === 0) {
      return NextResponse.json(
        { error: 'Region not found' },
        { status: 404 }
      );
    }

    const region = regions[0]
    const transformedRegion = {
      id: String(region.id),
      name: region.name,
      description: region.description,
      code: region.code,
      color: region.color || '#3B82F6',
      isActive: region.is_active === 1,
      managerId: region.manager_id,
      createdBy: region.created_by,
      createdAt: region.created_at,
      updatedAt: region.updated_at,
      country: region.country
    }

    return NextResponse.json(transformedRegion);

  } catch (error) {
    console.error('❌ Error fetching region:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch region',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

// PUT - Update a region
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const regionId = params.id;
    const body = await request.json();
    console.log('💾 Updating region:', regionId, body);

    // Build dynamic update query based on provided fields
    const updates: string[] = [];
    const values: any[] = [];

    if (body.name !== undefined) {
      updates.push('name = ?');
      values.push(body.name);
    }
    if (body.description !== undefined) {
      updates.push('description = ?');
      values.push(body.description);
    }
    if (body.code !== undefined) {
      updates.push('code = ?');
      values.push(body.code);
    }
    if (body.country !== undefined) {
      updates.push('country = ?');
      values.push(body.country);
    }
    if (body.isActive !== undefined) {
      updates.push('is_active = ?');
      values.push(body.isActive ? 1 : 0);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    values.push(regionId);

    await query(
      `UPDATE regions SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    // Fetch and return updated region
    const updatedRegions = await query<any>(
      'SELECT * FROM regions WHERE id = ?',
      [regionId]
    );

    if (updatedRegions.length === 0) {
      return NextResponse.json(
        { error: 'Region not found after update' },
        { status: 404 }
      );
    }

    const region = updatedRegions[0]
    const transformedRegion = {
      id: String(region.id),
      name: region.name,
      description: region.description,
      code: region.code,
      color: region.color || '#3B82F6',
      isActive: region.is_active === 1,
      managerId: region.manager_id,
      createdBy: region.created_by,
      createdAt: region.created_at,
      updatedAt: region.updated_at,
      country: region.country
    }

    console.log('✅ Region updated successfully');

    return NextResponse.json({
      success: true,
      data: transformedRegion
    });

  } catch (error) {
    console.error('❌ Error updating region:', error);
    return NextResponse.json(
      { 
        error: 'Failed to update region',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete a region
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const regionId = params.id;
    console.log('🗑️ Deleting region:', regionId);

    // Check if region has sales reps assigned
    const salesReps = await query(
      'SELECT COUNT(*) as count FROM sales_reps WHERE region_id = ?',
      [regionId]
    );

    if (salesReps[0].count > 0) {
      return NextResponse.json(
        { 
          error: 'Cannot delete region with assigned sales representatives',
          details: `This region has ${salesReps[0].count} sales rep(s) assigned. Please reassign them first.`
        },
        { status: 400 }
      );
    }

    // Delete the region
    const result = await query(
      'DELETE FROM regions WHERE id = ?',
      [regionId]
    );

    if ((result as any).affectedRows === 0) {
      return NextResponse.json(
        { error: 'Region not found' },
        { status: 404 }
      );
    }

    console.log('✅ Region deleted successfully');

    return NextResponse.json({
      success: true,
      message: 'Region deleted successfully'
    });

  } catch (error) {
    console.error('❌ Error deleting region:', error);
    return NextResponse.json(
      { 
        error: 'Failed to delete region',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
