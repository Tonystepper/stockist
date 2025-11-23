import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const priority = searchParams.get('priority');
    const isAnonymous = searchParams.get('isAnonymous');

    let whereConditions: string[] = [];
    let queryParams: any[] = [];

    if (status && status !== 'all') {
      whereConditions.push('s.status = ?');
      queryParams.push(status);
    }

    if (category && category !== 'all') {
      whereConditions.push('s.category_id = ?');
      queryParams.push(category);
    }

    if (priority && priority !== 'all') {
      whereConditions.push('s.priority = ?');
      queryParams.push(priority);
    }

    if (isAnonymous !== null && isAnonymous !== undefined) {
      whereConditions.push('s.is_anonymous = ?');
      queryParams.push(isAnonymous === 'true' ? 1 : 0);
    }

    const whereClause = whereConditions.length > 0 
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';

    const suggestions = await query(
      `SELECT 
        s.*,
        CASE 
          WHEN s.is_anonymous = 1 THEN 'Anonymous'
          ELSE u.full_name
        END as submitter_name,
        sc.name as category_name,
        sr.id as sales_rep_number,
        r.name as region_name
      FROM suggestions s
      LEFT JOIN sales_reps sr ON s.sales_rep_id = sr.id
      LEFT JOIN users u ON sr.user_id = u.id
      LEFT JOIN regions r ON sr.region_id = r.id
      LEFT JOIN suggestion_categories sc ON s.category_id = sc.id
      ${whereClause}
      ORDER BY s.created_at DESC`,
      queryParams
    );

    // Transform to camelCase and handle anonymous
    const transformedSuggestions = (suggestions as any[]).map(suggestion => ({
      id: String(suggestion.id),
      salesRepId: suggestion.is_anonymous ? null : String(suggestion.sales_rep_id),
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
      submitterName: suggestion.submitter_name,
      categoryName: suggestion.category_name,
      salesRepNumber: suggestion.sales_rep_number ? String(suggestion.sales_rep_number) : null,
      regionName: suggestion.region_name
    }));

    return NextResponse.json({
      success: true,
      data: transformedSuggestions,
    });
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
