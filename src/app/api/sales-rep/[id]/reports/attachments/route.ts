import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/mysql'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { existsSync } from 'fs'

// POST - Upload attachment for a sales report
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const reportId = formData.get('reportId') as string
    const uploadedBy = formData.get('uploadedBy') as string

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    if (!reportId) {
      return NextResponse.json(
        { error: 'Report ID is required' },
        { status: 400 }
      )
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size exceeds 10MB limit' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'image/gif',
      'text/csv',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Allowed: PDF, Excel, Word, Images, CSV' },
        { status: 400 }
      )
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'sales-reports')
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const uniqueFileName = `${timestamp}_${sanitizedFileName}`
    const filePath = path.join(uploadsDir, uniqueFileName)
    const fileUrl = `/uploads/sales-reports/${uniqueFileName}`

    // Save file to disk
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Save to database
    const result = await query(
      `INSERT INTO sales_report_attachments 
       (report_id, file_name, file_url, file_size, mime_type) 
       VALUES (?, ?, ?, ?, ?)`,
      [reportId, file.name, fileUrl, file.size, file.type]
    )

    const attachmentId = (result as any).insertId

    // Fetch the created attachment
    const attachments = await query(
      `SELECT * FROM sales_report_attachments WHERE id = ?`,
      [attachmentId]
    )

    const attachment = attachments[0]

    return NextResponse.json({
      success: true,
      attachment: {
        id: attachment.id,
        reportId: attachment.report_id,
        fileName: attachment.file_name,
        fileUrl: attachment.file_url,
        fileSize: attachment.file_size,
        mimeType: attachment.mime_type,
        uploadedAt: attachment.uploaded_at
      }
    })
  } catch (error) {
    console.error('Error uploading attachment:', error)
    return NextResponse.json(
      { error: 'Failed to upload attachment' },
      { status: 500 }
    )
  }
}

// GET - Get all attachments for a sales report
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const searchParams = request.nextUrl.searchParams
    const reportId = searchParams.get('reportId')

    if (!reportId) {
      return NextResponse.json(
        { error: 'Report ID is required' },
        { status: 400 }
      )
    }

    const attachments = await query(
      `SELECT * FROM sales_report_attachments WHERE report_id = ? ORDER BY uploaded_at DESC`,
      [reportId]
    )

    const formattedAttachments = attachments.map((att: any) => ({
      id: att.id,
      reportId: att.report_id,
      fileName: att.file_name,
      fileUrl: att.file_url,
      fileSize: att.file_size,
      mimeType: att.mime_type,
      uploadedAt: att.uploaded_at
    }))

    return NextResponse.json(formattedAttachments)
  } catch (error) {
    console.error('Error fetching attachments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch attachments' },
      { status: 500 }
    )
  }
}
