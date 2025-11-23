import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/mysql'

// GET - Get all attachments for a sales report
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const salesReportId = searchParams.get('salesReportId')

    if (!salesReportId) {
      return NextResponse.json(
        { error: 'Sales Report ID is required' },
        { status: 400 }
      )
    }

    console.log('📎 Fetching attachments for report:', salesReportId)

    const attachments = await query(
      `SELECT 
        id,
        report_id as salesReportId,
        file_name as fileName,
        file_url as filePath,
        file_size as fileSize,
        mime_type as fileType,
        uploaded_at as uploadDate,
        uploaded_at as createdAt
      FROM sales_report_attachments 
      WHERE report_id = ? 
      ORDER BY uploaded_at DESC`,
      [salesReportId]
    )

    console.log(`✅ Found ${attachments.length} attachments`)

    // Convert to match the interface expected by the modal
    const formattedAttachments = attachments.map((att: any) => ({
      id: String(att.id),
      salesReportId: String(att.salesReportId),
      fileName: att.fileName,
      filePath: att.filePath,
      fileSize: att.fileSize,
      fileType: att.fileType,
      uploadDate: att.uploadDate,
      createdAt: att.createdAt
    }))

    return NextResponse.json(formattedAttachments)
  } catch (error) {
    console.error('❌ Error fetching attachments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch attachments' },
      { status: 500 }
    )
  }
}
