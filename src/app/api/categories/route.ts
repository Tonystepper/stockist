import { NextRequest, NextResponse } from 'next/server'
import { query, insert } from '@/lib/mysql'

export async function GET(request: NextRequest) {
  try {
    const categories: any = await query(
      'SELECT * FROM categories ORDER BY sort_order ASC, name ASC'
    );

    return NextResponse.json({ 
      success: true, 
      categories: categories,
      total: categories.length,
      source: 'mysql'
    });

  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const categoryData = await request.json()
    
    // Validate required fields
    if (!categoryData.name) {
      return NextResponse.json(
        { success: false, error: 'Category name is required' },
        { status: 400 }
      )
    }

    const slug = categoryData.slug || categoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const categoryId = await insert('categories', {
      name: categoryData.name,
      description: categoryData.description || '',
      slug: slug,
      parent_id: categoryData.parentId || null,
      is_active: categoryData.isActive !== false,
      sort_order: categoryData.sortOrder || 1,
      created_at: new Date(),
      updated_at: new Date()
    });

    const [newCategory] = await query(
      'SELECT * FROM categories WHERE id = ?',
      [categoryId]
    );

    return NextResponse.json({
      success: true,
      category: newCategory,
      message: 'Category created successfully',
      source: 'mysql'
    });

  } catch (error) {
    console.error('Error creating category:', error)
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred'
    return NextResponse.json(
      { success: false, error: 'Failed to create category', details: errorMessage },
      { status: 500 }
    )
  }
}