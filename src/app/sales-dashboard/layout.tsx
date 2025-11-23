'use client'

import { useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'

export default function SalesDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { currentUser, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Redirect if not authenticated
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    // Redirect if not a sales rep
    if (currentUser?.role !== 'Sales Rep') {
      if (currentUser?.permissions?.canAccessAdmin) {
        router.push('/admin')
      } else {
        router.push('/dashboard')
      }
      return
    }
  }, [isAuthenticated, currentUser, router])

  // Show loading while checking authentication
  if (!isAuthenticated || currentUser?.role !== 'Sales Rep') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}