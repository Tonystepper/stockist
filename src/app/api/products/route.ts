import { NextRequest, NextResponse } from 'next/server'
import { query, insert } from '@/lib/mysql'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'active'
    const category = searchParams.get('category')
    const searchTerm = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = (page - 1) * limit

    let sql = 'SELECT * FROM products WHERE is_active = ?'
    const params: any[] = [status === 'active' ? 1 : 0]

    if (category) {
      sql += ' AND category = ?'
      params.push(category)
    }

    if (searchTerm) {
      sql += ' AND (name LIKE ? OR description LIKE ? OR short_description LIKE ?)'
      const searchPattern = `%${searchTerm}%`
      params.push(searchPattern, searchPattern, searchPattern)
    }

    // Get total count for pagination
    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total')
    const countParams = [...params]
    const countResult = await query(countSql, countParams)
    const totalProducts = countResult[0]?.total || 0

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
    params.push(limit, offset)

    const rawProducts = await query(sql, params)
    
    // Transform database fields to match frontend expectations
    const products = rawProducts.map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      shortDescription: p.short_description || p.description,
      category: p.category,
      categorySlug: p.subcategory,
      brand: p.brand,
      basePrice: parseFloat(p.base_price) || 0,
      images: (() => {
        try {
          if (p.image_urls && Array.isArray(JSON.parse(p.image_urls))) {
            return JSON.parse(p.image_urls).map((url: string, idx: number) => ({
              url,
              alt: p.name,
              isPrimary: idx === 0
            }))
          }
        } catch (e) {}
        return [{
          url: p.image_url || '/api/placeholder/300/300',
          alt: p.name,
          isPrimary: true
        }]
      })(),
      weight: p.weight ? parseFloat(p.weight) : undefined,
      dimensions: (() => {
        try {
          return p.dimensions ? JSON.parse(p.dimensions) : undefined
        } catch (e) {
          return undefined
        }
      })(),
      unitOfMeasure: p.unit,
      moq: p.min_order_quantity || 1,
      isActive: p.is_active === 1,
      isFeatured: p.is_featured === 1,
      status: p.is_active === 1 ? 'active' : 'inactive',
      createdAt: p.created_at,
      updatedAt: p.updated_at
    }))

    return NextResponse.json({ 
      success: true, 
      products: products,
      total: totalProducts,
      page: page,
      limit: limit,
      totalPages: Math.ceil(totalProducts / limit),
      source: 'mysql'
    }, {
      headers: {
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600'
      }
    })

  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const productData = await request.json()
    
    // Validate required fields
    const requiredFields = ['name', 'category', 'shortDescription', 'baseCost', 'visibleToGroups']
    for (const field of requiredFields) {
      if (!productData[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Create product in MySQL
    const productId = await insert('products', {
      name: productData.name,
      description: productData.description || productData.shortDescription,
      short_description: productData.shortDescription,
      full_description: productData.fullDescription || '',
      key_features: JSON.stringify(productData.keyFeatures || []),
      category: productData.category,
      subcategory: productData.subcategory || null,
      image: productData.image || '/api/placeholder/400/300',
      images: JSON.stringify((productData.images || []).map((imageUrl: string, index: number) => ({
        url: imageUrl,
        alt: productData.name,
        is_primary: index === 0
      }))),
      image_order: JSON.stringify(productData.imageOrder || []),
      video_url: productData.videoUrl || null,
      downloadable_assets: JSON.stringify(productData.downloadableAssets || []),
      base_price: productData.basePrice || productData.baseCost * 1.5,
      base_cost: productData.baseCost,
      moq: productData.moq || 1,
      visible_to_groups: JSON.stringify(productData.visibleToGroups || []),
      status: productData.status || 'active',
      tiered_pricing: JSON.stringify(productData.tieredPricing || []),
      created_at: new Date(),
      updated_at: new Date()
    })

    // Fetch the created product
    const [newProduct] = await query(
      'SELECT * FROM products WHERE id = ?',
      [productId]
    )

    return NextResponse.json({
      success: true,
      product: newProduct,
      message: 'Product created successfully',
      source: 'mysql'
    })

  } catch (error) {
    console.error('Error creating product:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 }
    )
  }
}