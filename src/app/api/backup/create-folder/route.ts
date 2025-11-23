import { NextRequest, NextResponse } from 'next/server'
import * as fs from 'fs'
import * as path from 'path'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { parentPath, folderName } = body

    if (!parentPath || !folderName) {
      return NextResponse.json({
        success: false,
        message: 'Parent path and folder name are required'
      }, { status: 400 })
    }

    // Validate folder name
    const invalidChars = /[<>:"/\\|?*]/
    if (invalidChars.test(folderName)) {
      return NextResponse.json({
        success: false,
        message: 'Folder name contains invalid characters'
      }, { status: 400 })
    }

    // Security check - prevent directory traversal
    const normalizedParentPath = path.normalize(parentPath)
    
    // Check if parent path exists
    if (!fs.existsSync(normalizedParentPath)) {
      return NextResponse.json({
        success: false,
        message: 'Parent directory does not exist'
      }, { status: 404 })
    }

    // Check if parent is a directory
    const parentStats = fs.statSync(normalizedParentPath)
    if (!parentStats.isDirectory()) {
      return NextResponse.json({
        success: false,
        message: 'Parent path is not a directory'
      }, { status: 400 })
    }

    // Create the new folder path
    const newFolderPath = path.join(normalizedParentPath, folderName)

    // Check if folder already exists
    if (fs.existsSync(newFolderPath)) {
      return NextResponse.json({
        success: false,
        message: 'A folder with this name already exists'
      }, { status: 409 })
    }

    // Create the folder
    fs.mkdirSync(newFolderPath, { recursive: true })

    return NextResponse.json({
      success: true,
      message: 'Folder created successfully',
      data: {
        folderPath: newFolderPath + path.sep
      }
    })

  } catch (error: any) {
    console.error('Create folder error:', error)
    
    // Handle permission errors
    if (error.code === 'EACCES' || error.code === 'EPERM') {
      return NextResponse.json({
        success: false,
        message: 'Permission denied. Cannot create folder in this location.'
      }, { status: 403 })
    }

    // Handle disk space errors
    if (error.code === 'ENOSPC') {
      return NextResponse.json({
        success: false,
        message: 'Not enough disk space to create folder.'
      }, { status: 507 })
    }

    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to create folder'
    }, { status: 500 })
  }
}
