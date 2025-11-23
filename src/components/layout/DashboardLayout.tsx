'use client'

import { ReactNode } from 'react'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { ThemedLayout } from '@/components/layout/ThemedLayout'
import { useAuth } from '@/contexts/AuthContext'

interface DashboardLayoutProps {
  children: ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { currentUser } = useAuth()
  
  // Only show sidebar for distributor users (not admin or sales rep)
  const showSidebar = currentUser?.role !== 'Admin' && currentUser?.role !== 'Sales Rep'

  return (
    <ThemedLayout>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex">
          {showSidebar && <Sidebar />}
          <main className={`flex-1 p-4 lg:p-6 ${!showSidebar ? 'w-full' : ''}`}>
            {children}
          </main>
        </div>
      </div>
    </ThemedLayout>
  )
}