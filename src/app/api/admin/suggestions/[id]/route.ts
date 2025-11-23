import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

// GET - Fetch a specific suggestion
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const suggestionId = params.id;

    const suggestions = await query(
      `SELECT 
        s.*,
        CASE 
          WHEN s.is_anonymous = 1 THEN 'Anonymous'
          ELSE u.full_name
        END as submitter_name,
        sc.name as category_name,
        sr.id as sales_rep_number,
        r.name as region_name,
        responder.full_name as responder_name
      FROM suggestions s
      LEFT JOIN sales_reps sr ON s.sales_rep_id = sr.id
      LEFT JOIN users u ON sr.user_id = u.id
      LEFT JOIN regions r ON sr.region_id = r.id
      LEFT JOIN suggestion_categories sc ON s.category_id = sc.id
      LEFT JOIN users responder ON s.responded_by = responder.id
      WHERE s.id = ?`,
      [suggestionId]
    );

    if (!Array.isArray(suggestions) || suggestions.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Suggestion not found' },
        { status: 404 }
      );
    }

    const suggestion = suggestions[0] as any;

    const transformedSuggestion = {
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
      regionName: suggestion.region_name,
      responderName: suggestion.responder_name
    };

    return NextResponse.json({
      success: true,
      data: transformedSuggestion,
    });
  } catch (error) {
    console.error('Error fetching suggestion:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch suggestion' },
      { status: 500 }
    );
  }
}

// PATCH - Update suggestion status and response
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const suggestionId = params.id;
    const body = await request.json();
    
    const { status, adminResponse, respondedBy } = body;

    console.log('📝 PATCH suggestion:', { suggestionId, status, adminResponse, respondedBy });

    // Validate status
    const validStatuses = ['pending', 'submitted', 'reviewed', 'in-progress', 'implemented', 'rejected'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    // Build update query dynamically based on provided fields
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (status) {
      updateFields.push('status = ?');
      updateValues.push(status);
    }

    if (adminResponse !== undefined) {
      updateFields.push('response = ?');
      updateValues.push(adminResponse || null);
    }

    if (respondedBy) {
      // Find admin user ID by name
      const adminUsers = await query(
        'SELECT id FROM users WHERE full_name = ? AND role = ? LIMIT 1',
        [respondedBy, 'admin']
      );
      
      if (Array.isArray(adminUsers) && adminUsers.length > 0) {
        updateFields.push('responded_by = ?');
        updateValues.push((adminUsers[0] as any).id);
      }
    }

    // Always update responded_at when there's a response or status change
    if (status || adminResponse !== undefined) {
      updateFields.push('responded_at = NOW()');
    }

    updateFields.push('updated_at = NOW()');

    if (updateFields.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      );
    }

    // Add suggestionId to the end of values array
    updateValues.push(suggestionId);

    const updateQuery = `
      UPDATE suggestions 
      SET ${updateFields.join(', ')}
      WHERE id = ?
    `;

    console.log('🔄 Updating suggestion in database...', { updateQuery, updateValues });

    const updateResult = await query(updateQuery, updateValues);

    console.log('✅ Update result:', updateResult);

    return NextResponse.json({
      success: true,
      message: 'Suggestion updated successfully',
    });
  } catch (error) {
    console.error('❌ Error updating suggestion:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update suggestion' },
      { status: 500 }
    );
  }
}
