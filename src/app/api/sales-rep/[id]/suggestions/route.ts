import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

// GET - Fetch all suggestions for a specific sales rep
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const salesRepId = params.id;

    const suggestions = await query(
      `SELECT s.*, 
        sc.name as category_name,
        sc.description as category_description,
        u.full_name as responder_name
      FROM suggestions s
      LEFT JOIN suggestion_categories sc ON s.category_id = sc.id
      LEFT JOIN users u ON s.responded_by = u.id
      WHERE s.sales_rep_id = ?
      ORDER BY s.created_at DESC`,
      [salesRepId]
    );

    // Transform to camelCase
    const transformedSuggestions = (suggestions as any[]).map(suggestion => ({
      id: String(suggestion.id),
      salesRepId: String(suggestion.sales_rep_id),
      isAnonymous: Boolean(suggestion.is_anonymous),
      categoryId: suggestion.category_id ? String(suggestion.category_id) : null,
      title: suggestion.title,
      description: suggestion.description,
      priority: suggestion.priority,
      status: suggestion.status,
      response: suggestion.response,
      respondedBy: suggestion.responded_by ? String(suggestion.responded_by) : null,
      respondedAt: suggestion.responded_at,
      createdAt: suggestion.created_at,
      updatedAt: suggestion.updated_at,
      categoryName: suggestion.category_name,
      categoryDescription: suggestion.category_description,
      responderName: suggestion.responder_name
    }));

    return NextResponse.json({
      success: true,
      data: transformedSuggestions,
    });
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch suggestions' },
      { status: 500 }
    );
  }
}

// POST - Create a new suggestion
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const salesRepId = params.id;
    const body = await request.json();
    
    const { title, description, categoryId, priority = 'medium', isAnonymous = false } = body;

    // Validate required fields
    if (!title || !description) {
      return NextResponse.json(
        { success: false, error: 'Title and description are required' },
        { status: 400 }
      );
    }

    // For anonymous suggestions, we still store the sales_rep_id internally
    // but set is_anonymous flag to hide identity from admin
    const result = await query(
      `INSERT INTO suggestions 
        (sales_rep_id, is_anonymous, category_id, title, description, priority, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', NOW(), NOW())`,
      [
        salesRepId,
        isAnonymous ? 1 : 0,
        categoryId || null,
        title,
        description,
        priority
      ]
    );

    return NextResponse.json({
      success: true,
      data: {
        id: String((result as any).insertId),
        message: 'Suggestion submitted successfully'
      },
    });
  } catch (error) {
    console.error('Error creating suggestion:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create suggestion' },
      { status: 500 }
    );
  }
}
