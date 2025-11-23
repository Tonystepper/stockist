import { NextRequest, NextResponse } from 'next/server';
import { query, update, deleteFrom } from '@/lib/mysql';

// GET /api/products/[id] - Get single product
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const rawProducts = await query(
      'SELECT * FROM products WHERE id = ? AND is_active = 1',
      [id]
    );

    if (!rawProducts || rawProducts.length === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const p = rawProducts[0];
    
    // Transform database fields to match frontend expectations
    const product = {
      id: p.id,
      name: p.name,
      description: p.description,
      shortDescription: p.short_description || p.description,
      fullDescription: p.full_description || p.description,
      keyFeatures: (() => {
        try {
          return p.key_features ? JSON.parse(p.key_features) : []
        } catch (e) {
          return []
        }
      })(),
      category: p.category,
      categorySlug: p.subcategory,
      subcategory: p.subcategory,
      brand: p.brand,
      manufacturer: p.manufacturer,
      basePrice: parseFloat(p.base_price) || 0,
      baseCost: parseFloat(p.base_cost) || 0,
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
      moq: p.moq || p.min_order_quantity || 1,
      stockQuantity: p.stock_quantity || 0,
      sku: p.sku,
      barcode: p.barcode,
      isActive: p.is_active === 1,
      isFeatured: p.is_featured === 1,
      status: p.status || (p.is_active === 1 ? 'active' : 'inactive'),
      tags: (() => {
        try {
          return p.tags ? JSON.parse(p.tags) : []
        } catch (e) {
          return []
        }
      })(),
      videoUrl: p.video_url || '',
      visibleToGroups: (() => {
        try {
          return p.visible_to_groups ? JSON.parse(p.visible_to_groups) : []
        } catch (e) {
          return []
        }
      })(),
      tieredPricing: (() => {
        try {
          return p.tiered_pricing ? JSON.parse(p.tiered_pricing) : {}
        } catch (e) {
          return {}
        }
      })(),
      imageOrder: (() => {
        try {
          return p.image_order ? JSON.parse(p.image_order) : []
        } catch (e) {
          return []
        }
      })(),
      downloadableAssets: (() => {
        try {
          return p.downloadable_assets ? JSON.parse(p.downloadable_assets) : []
        } catch (e) {
          return []
        }
      })(),
      createdAt: p.created_at,
      updatedAt: p.updated_at
    };

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

// PUT /api/products/[id] - Update product
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productData = await request.json();

    // Validate required fields
    const requiredFields = ['name', 'category', 'shortDescription'];
    for (const field of requiredFields) {
      if (!productData[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Check if product exists
    const existingProduct = await query(
      'SELECT id FROM products WHERE id = ?',
      [id]
    );

    if (!existingProduct || existingProduct.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Update product in MySQL
    const updateData: Record<string, any> = {
      name: productData.name,
      description: productData.description || productData.shortDescription,
      short_description: productData.shortDescription,
      full_description: productData.fullDescription || '',
      key_features: JSON.stringify(productData.keyFeatures || []),
      category: productData.category,
      subcategory: productData.subcategory || null,
      updated_at: new Date()
    };

    // Optional fields
    if (productData.image) updateData.image_url = productData.image;
    if (productData.images) {
      updateData.image_urls = JSON.stringify((productData.images || []).map((img: any) => {
        if (typeof img === 'string') {
          return { url: img, alt: productData.name, is_primary: false };
        }
        return img;
      }));
    }
    if (productData.imageOrder) updateData.image_order = JSON.stringify(productData.imageOrder);
    if (productData.videoUrl !== undefined) updateData.video_url = productData.videoUrl;
    if (productData.downloadableAssets) updateData.downloadable_assets = JSON.stringify(productData.downloadableAssets);
    if (productData.basePrice !== undefined) updateData.base_price = productData.basePrice;
    if (productData.baseCost !== undefined) updateData.base_cost = productData.baseCost;
    if (productData.moq !== undefined) updateData.moq = productData.moq;
    if (productData.visibleToGroups) updateData.visible_to_groups = JSON.stringify(productData.visibleToGroups);
    if (productData.status !== undefined) {
      updateData.status = productData.status;
      updateData.is_active = productData.status === 'active' ? 1 : 0;
    }
    if (productData.tieredPricing) updateData.tiered_pricing = JSON.stringify(productData.tieredPricing);

    await update('products', updateData, 'id = ?', [id]);

    // Fetch the updated product
    const [updatedProduct] = await query(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );

    return NextResponse.json({
      success: true,
      product: updatedProduct,
      message: 'Product updated successfully',
      source: 'mysql'
    });

  } catch (error) {
    console.error('Error updating product:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to update product';
    return NextResponse.json(
      { success: false, error: errorMessage, details: String(error) },
      { status: 500 }
    );
  }
}

// DELETE /api/products/[id] - Delete product
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if product exists
    const existingProduct = await query(
      'SELECT id FROM products WHERE id = ?',
      [id]
    );

    if (!existingProduct || existingProduct.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Soft delete - set is_active to 0
    await update('products', { is_active: 0, updated_at: new Date() }, 'id = ?', [id]);

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
      source: 'mysql'
    });

  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}

