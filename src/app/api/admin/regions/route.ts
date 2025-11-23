import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/mysql'

export interface Region {
  id: number
  name: string
  description?: string
  code?: string
  country?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateRegionData {
  name: string
  description?: string
  code?: string
  country?: string
}

export interface UpdateRegionData {
  name?: string
  description?: string
  code?: string
  country?: string
  is_active?: boolean
}

// GET - Fetch all regions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const activeOnly = searchParams.get('active') === 'true'

    let sql = 'SELECT * FROM regions'
    const params: any[] = []

    if (activeOnly) {
      sql += ' WHERE is_active = ?'
      params.push(1)
    }

    sql += ' ORDER BY name ASC'

    const regions = await query<any>(sql, params)
    
    // Transform snake_case to camelCase for frontend
    const transformedRegions = regions.map((region: any) => ({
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
    }))
    
    return NextResponse.json(transformedRegions)
  } catch (error) {
    console.error('Error in GET /api/admin/regions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create new region
export async function POST(request: NextRequest) {
  try {
    const body: CreateRegionData = await request.json();
    const { name, description, code, country } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Region name is required' }, { status: 400 });
    }

    try {
      const result = await query(
        'INSERT INTO regions (name, description, code, country, is_active) VALUES (?, ?, ?, ?, ?)',
        [name, description || null, code || null, country || 'Kenya', 1]
      )
      
      const newRegion = await query<any>(
        'SELECT * FROM regions WHERE id = ?',
        [(result as any).insertId]
      )
      
      const region = newRegion[0]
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
      
      return NextResponse.json(transformedRegion, { status: 201 });
    } catch (serviceError: any) {
      console.error('Service error in POST /api/admin/regions:', serviceError);
      return NextResponse.json({ error: serviceError.message || String(serviceError) }, { status: 500 });
    }
  } catch (error) {
    console.error('Error in POST /api/admin/regions:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}