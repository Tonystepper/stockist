'use client'

import { useEffect, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { DashboardLayout } from '@/components/layout/DashboardLayout'

interface AuthGuardProps {
  children: ReactNode
}

const publicPaths = ['/login', '/register']

export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !publicPaths.includes(pathname)) {
      router.push('/login')
    }
  }, [isAuthenticated, isLoading, pathname, router])

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // If not authenticated and not on a public page, return null (redirect will happen)
  if (!isAuthenticated && !publicPaths.includes(pathname)) {
    return null
  }

  // If on a public page (login/register), render children directly
  if (publicPaths.includes(pathname)) {
    return <>{children}</>
  }

  // If on admin or sales-dashboard page, render children directly (they have their own layouts)
  if (pathname.startsWith('/admin') || pathname.startsWith('/sales-dashboard')) {
    return <>{children}</>
  }

  // If authenticated and on a protected page, render children in dashboard layout (distributors only)
  return (
    <DashboardLayout>
      {children}
    </DashboardLayout>
  )
}