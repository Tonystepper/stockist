import { NextRequest, NextResponse } from 'next/server';
import { query, update, deleteFrom } from '@/lib/mysql';

// GET /api/categories/[id] - Get single category
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const categories = await query(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );

    if (!categories || categories.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      category: categories[0],
      source: 'mysql'
    });

  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch category' },
      { status: 500 }
    );
  }
}

// PUT /api/categories/[id] - Update category
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryData = await request.json();

    // Validate required fields
    if (!categoryData.name) {
      return NextResponse.json(
        { success: false, error: 'Category name is required' },
        { status: 400 }
      );
    }

    // Check if category exists
    const existingCategory = await query(
      'SELECT id FROM categories WHERE id = ?',
      [id]
    );

    if (!existingCategory || existingCategory.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    const slug = categoryData.slug || categoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    // Update category in MySQL
    await update('categories', {
      name: categoryData.name,
      description: categoryData.description || '',
      slug: slug,
      parent_id: categoryData.parentId || null,
      is_active: categoryData.isActive !== false,
      sort_order: categoryData.sortOrder || 1,
      updated_at: new Date()
    }, 'id = ?', [id]);

    // Fetch the updated category
    const [updatedCategory] = await query(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );

    return NextResponse.json({
      success: true,
      category: updatedCategory,
      message: 'Category updated successfully',
      source: 'mysql'
    });

  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update category' },
      { status: 500 }
    );
  }
}

// DELETE /api/categories/[id] - Delete category
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const forceDelete = searchParams.get('force') === 'true';

    // Check if category exists
    const existingCategory = await query(
      'SELECT id, name FROM categories WHERE id = ?',
      [id]
    );

    if (!existingCategory || existingCategory.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );
    }

    // Check for child categories
    const childCategories = await query(
      'SELECT id FROM categories WHERE parent_id = ?',
      [id]
    );

    // Check for products using this category
    const productsWithCategory = await query(
      'SELECT id FROM products WHERE category = ?',
      [existingCategory[0].name]
    );

    if (!forceDelete && (childCategories.length > 0 || productsWithCategory.length > 0)) {
      return NextResponse.json({
        success: false,
        error: `Cannot delete category. It has ${childCategories.length} subcategories and ${productsWithCategory.length} products.`,
        canForceDelete: true,
        childCount: childCategories.length,
        productCount: productsWithCategory.length
      }, { status: 400 });
    }

    let deletedCount = 1;

    // If force delete, delete all child categories recursively
    if (forceDelete && childCategories.length > 0) {
      const deleteRecursive = async (categoryId: string): Promise<number> => {
        const children = await query(
          'SELECT id FROM categories WHERE parent_id = ?',
          [categoryId]
        );
        
        let count = 0;
        for (const child of children) {
          count += await deleteRecursive(child.id);
        }
        
        await deleteFrom('categories', 'id = ?', [categoryId]);
        return count + 1;
      };

      deletedCount = await deleteRecursive(id);
    } else {
      // Simple delete
      await deleteFrom('categories', 'id = ?', [id]);
    }

    return NextResponse.json({
      success: true,
      message: 'Category deleted successfully',
      deletedCount,
      source: 'mysql'
    });

  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete category' },
      { status: 500 }
    );
  }
}
