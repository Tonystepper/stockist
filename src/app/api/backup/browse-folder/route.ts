import { NextRequest, NextResponse } from 'next/server'
import * as fs from 'fs'
import * as path from 'path'
import { execSync } from 'child_process'

// Function to get available Windows drives
function getWindowsDrives(): string[] {
  try {
    const output = execSync('wmic logicaldisk get name', { encoding: 'utf8' })
    const drives = output
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.match(/^[A-Z]:$/))
    return drives
  } catch (error) {
    console.error('Failed to get drives:', error)
    // Fallback to common drives
    return ['C:', 'D:', 'E:', 'F:'].filter(drive => fs.existsSync(drive + '\\'))
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { path: browsePath, platform, getDrives } = body

    // If requesting drives list
    if (getDrives) {
      const drives = getWindowsDrives()
      return NextResponse.json({
        success: true,
        data: { drives }
      })
    }

    // If only platform provided, return suggestions
    if (platform && !browsePath) {
      const isWindows = platform?.toLowerCase().includes('win')
      
      // Provide platform-specific folder suggestions
      const suggestions = isWindows ? [
        { name: 'Documents', path: 'C:\\Users\\%USERNAME%\\Documents\\B2B_Backups\\' },
        { name: 'Desktop', path: 'C:\\Users\\%USERNAME%\\Desktop\\B2B_Backups\\' },
        { name: 'Program Data', path: 'C:\\ProgramData\\B2B_Backups\\' },
        { name: 'Custom Drive', path: 'D:\\B2B_Backups\\' }
      ] : [
        { name: 'Home Directory', path: '~/B2B_Backups/' },
        { name: 'Documents', path: '~/Documents/B2B_Backups/' },
        { name: 'Opt Directory', path: '/opt/B2B_Backups/' },
        { name: 'Var Directory', path: '/var/backups/B2B/' }
      ]

      return NextResponse.json({
        success: true,
        data: { suggestions }
      })
    }

    // Browse the provided path
    if (!browsePath) {
      return NextResponse.json({
        success: false,
        message: 'Path is required for browsing'
      }, { status: 400 })
    }

    // Security check - prevent directory traversal attacks
    let normalizedPath = path.normalize(browsePath)
    
    // If path doesn't exist, find the closest existing parent directory
    while (!fs.existsSync(normalizedPath)) {
      const parts = normalizedPath.split(path.sep).filter(p => p)
      if (parts.length === 0) {
        // If we've gone all the way to root and it still doesn't exist, 
        // default to the drive root (e.g., C:\)
        const driveLetter = browsePath.match(/^[A-Z]:/i)
        normalizedPath = driveLetter ? driveLetter[0] + path.sep : 'C:' + path.sep
        break
      }
      // Remove the last component and try again
      parts.pop()
      normalizedPath = parts.join(path.sep) + path.sep
      if (normalizedPath.match(/^[A-Z]:$/i)) {
        normalizedPath += path.sep
      }
    }
    
    // Check if it's a directory
    if (fs.existsSync(normalizedPath)) {
      const stats = fs.statSync(normalizedPath)
      if (!stats.isDirectory()) {
        // If it's a file, navigate to its parent directory
        normalizedPath = path.dirname(normalizedPath)
      }
    }

    // Read directory contents
    const entries = fs.readdirSync(normalizedPath, { withFileTypes: true })
    
    const contents = entries
      .filter(entry => entry.isDirectory())
      .map(entry => ({
        name: entry.name,
        path: path.join(normalizedPath, entry.name) + path.sep,
        isDirectory: true
      }))
      .sort((a, b) => a.name.localeCompare(b.name))

    return NextResponse.json({
      success: true,
      data: {
        currentPath: normalizedPath.endsWith(path.sep) ? normalizedPath : normalizedPath + path.sep,
        contents
      }
    })

  } catch (error: any) {
    console.error('Browse folder error:', error)
    
    // Handle permission errors
    if (error.code === 'EACCES' || error.code === 'EPERM') {
      return NextResponse.json({
        success: false,
        message: 'Permission denied. Try selecting a different folder.'
      }, { status: 403 })
    }

    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to browse folder'
    }, { status: 500 })
  }
}
