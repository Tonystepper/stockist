import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET() {
  try {
    const categories = await query(`
      SELECT * FROM suggestion_categories ORDER BY name ASC
    `);

    // Transform to camelCase
    const transformedCategories = (categories as any[]).map(cat => ({
      id: String(cat.id),
      name: cat.name,
      description: cat.description,
      icon: cat.icon,
      color: cat.color,
      displayOrder: cat.display_order,
      isActive: Boolean(cat.is_active),
      createdAt: cat.created_at
    }));

    return NextResponse.json({
      success: true,
      data: transformedCategories,
    });
  } catch (error) {
    console.error('Error fetching suggestion categories:', error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
