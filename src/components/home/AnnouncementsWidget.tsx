'use client'

import { useState, useEffect } from 'react'
import { SpeakerWaveIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { Announcement } from '@/types/announcements'

interface DisplayAnnouncement {
  id: string
  title: string
  content: string
  date: string
  type: 'info' | 'warning' | 'error' | 'success'
  isImportant: boolean
}

export function AnnouncementsWidget() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [displayAnnouncements, setDisplayAnnouncements] = useState<DisplayAnnouncement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dismissedAnnouncements, setDismissedAnnouncements] = useState<Set<string>>(new Set())
  
  // Mock current user ID (in production, this would come from auth context)
  const currentUserId = 'distributor-1'

  useEffect(() => {
    fetchAnnouncements()
    fetchDismissedAnnouncements()
    
    // Listen for announcement updates (when admin deletes)
    const handleAnnouncementUpdate = () => {
      fetchAnnouncements()
    }
    
    window.addEventListener('announcementUpdated', handleAnnouncementUpdate)
    
    return () => {
      window.removeEventListener('announcementUpdated', handleAnnouncementUpdate)
    }
  }, [])

  const fetchAnnouncements = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/announcements')
      
      if (!response.ok) {
        throw new Error('Failed to fetch announcements')
      }
      
      const data = await response.json()
      
      if (data.success) {
        setAnnouncements(data.announcements || [])
        
        const transformed = (data.announcements || []).map((announcement: Announcement) => ({
          id: announcement.id,
          title: announcement.title,
          content: announcement.content,
          date: announcement.createdAt,
          type: announcement.priority === 'high' ? 'warning' : 'info' as 'info' | 'warning' | 'error' | 'success',
          isImportant: announcement.priority === 'high' || announcement.isPinned
        }))
        
        setDisplayAnnouncements(transformed)
      }
    } catch (err) {
      console.error('Error fetching announcements:', err)
      setError('Failed to load announcements')
    } finally {
      setLoading(false)
    }
  }

  const fetchDismissedAnnouncements = async () => {
    try {
      const response = await fetch(`/api/announcements/dismiss?userId=${currentUserId}`)
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setDismissedAnnouncements(new Set(data.dismissedAnnouncements))
        }
      }
    } catch (err) {
      console.error('Error fetching dismissed announcements:', err)
    }
  }

  const dismissAnnouncement = async (id: string) => {
    try {
      const response = await fetch('/api/announcements/dismiss', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          announcementId: id,
          userId: currentUserId
        })
      })
      
      if (response.ok) {
        setDismissedAnnouncements(prev => new Set(Array.from(prev).concat(id)))
        console.log(`✅ Announcement ${id} dismissed for user ${currentUserId}`)
      } else {
        console.error('Failed to dismiss announcement')
      }
    } catch (err) {
      console.error('Error dismissing announcement:', err)
    }
  }

  const getAnnouncementStyles = (type: string, isImportant: boolean) => {
    const baseStyles = "p-4 rounded-lg border"
    
    if (isImportant) {
      return `${baseStyles} bg-red-50 border-red-200`
    }
    
    switch (type) {
      case 'warning':
        return `${baseStyles} bg-yellow-50 border-yellow-200`
      case 'error':
        return `${baseStyles} bg-red-50 border-red-200`
      case 'success':
        return `${baseStyles} bg-green-50 border-green-200`
      default:
        return `${baseStyles} bg-blue-50 border-blue-200`
    }
  }

  const getIconColor = (type: string, isImportant: boolean) => {
    if (isImportant) {
      return 'text-red-500'
    }
    
    switch (type) {
      case 'warning':
        return 'text-yellow-500'
      case 'error':
        return 'text-red-500'
      case 'success':
        return 'text-green-500'
      default:
        return 'text-blue-500'
    }
  }

  const visibleAnnouncements = displayAnnouncements.filter(
    announcement => !dismissedAnnouncements.has(announcement.id)
  )

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-red-600 text-sm">{error}</div>
      </div>
    )
  }

  if (visibleAnnouncements.length === 0) {
    return null
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center">
          <SpeakerWaveIcon className="h-5 w-5 text-gray-400 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900">
            Announcements
          </h2>
        </div>
      </div>
      
      <div className="p-6 space-y-4">
        {visibleAnnouncements.map((announcement: DisplayAnnouncement) => (
          <div
            key={announcement.id}
            className={getAnnouncementStyles(announcement.type, announcement.isImportant)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <SpeakerWaveIcon 
                    className={`h-4 w-4 mr-2 ${getIconColor(announcement.type, announcement.isImportant)}`} 
                  />
                  <h3 className="font-medium text-gray-900">
                    {announcement.title}
                    {announcement.isImportant && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                        Important
                      </span>
                    )}
                  </h3>
                </div>
                <p className="text-gray-700 text-sm mb-2">
                  {announcement.content.replace(/<[^>]+>/g, '')}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(announcement.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <button
                onClick={() => dismissAnnouncement(announcement.id)}
                className="ml-4 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Dismiss announcement"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
