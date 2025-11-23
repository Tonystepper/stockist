import { NextRequest, NextResponse } from 'next/server'
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'

// Data directory for persistence
const DATA_DIR = join(process.cwd(), 'data')
const DISMISSALS_FILE = join(DATA_DIR, 'user-dismissals.json')

// Ensure data directory exists
const ensureDataDirectory = () => {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true })
  }
}

// Load dismissals from file
const loadDismissals = () => {
  try {
    ensureDataDirectory()
    if (existsSync(DISMISSALS_FILE)) {
      const data = readFileSync(DISMISSALS_FILE, 'utf8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('Error loading dismissals:', error)
  }
  return []
}

// Save dismissals to file
const saveDismissals = (dismissals: any[]) => {
  try {
    ensureDataDirectory()
    writeFileSync(DISMISSALS_FILE, JSON.stringify(dismissals, null, 2))
    console.log('📁 User dismissals saved to file')
  } catch (error) {
    console.error('Error saving dismissals:', error)
  }
}

// In-memory storage for user dismissals (loaded from file)
// Structure: { userId: string, announcementId: string, dismissedAt: string }[]
let userDismissals: Array<{
  userId: string
  announcementId: string
  dismissedAt: string
}> = loadDismissals()

// POST /api/announcements/dismiss - Dismiss announcement for current user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { announcementId, userId } = body
    
    if (!announcementId || !userId) {
      return NextResponse.json(
        { success: false, error: 'Announcement ID and User ID are required' },
        { status: 400 }
      )
    }
    
    // Check if already dismissed
    const existingDismissal = userDismissals.find(
      d => d.userId === userId && d.announcementId === announcementId
    )
    
    if (!existingDismissal) {
      userDismissals.push({
        userId,
        announcementId,
        dismissedAt: new Date().toISOString()
      })
      
      // Save to file
      saveDismissals(userDismissals)
      
      console.log(`👋 User ${userId} dismissed announcement: ${announcementId}`)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Announcement dismissed for user'
    })
  } catch (error) {
    console.error('Error dismissing announcement:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to dismiss announcement' },
      { status: 500 }
    )
  }
}

// GET /api/announcements/dismiss - Get dismissed announcements for user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      )
    }
    
    const userDismissedIds = userDismissals
      .filter(d => d.userId === userId)
      .map(d => d.announcementId)
    
    return NextResponse.json({
      success: true,
      dismissedAnnouncements: userDismissedIds
    })
  } catch (error) {
    console.error('Error fetching dismissed announcements:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch dismissed announcements' },
      { status: 500 }
    )
  }
}

// DELETE /api/announcements/dismiss - Clear dismissal (for testing)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const announcementId = searchParams.get('announcementId')
    
    if (userId && announcementId) {
      userDismissals = userDismissals.filter(
        d => !(d.userId === userId && d.announcementId === announcementId)
      )
    } else if (userId) {
      userDismissals = userDismissals.filter(d => d.userId !== userId)
    }
    
    // Save to file
    saveDismissals(userDismissals)
    
    return NextResponse.json({
      success: true,
      message: 'Dismissal cleared'
    })
  } catch (error) {
    console.error('Error clearing dismissal:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to clear dismissal' },
      { status: 500 }
    )
  }
}