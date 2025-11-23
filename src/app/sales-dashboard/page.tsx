'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { 
  ChartBarIcon, 
  UserGroupIcon, 
  ClipboardDocumentListIcon, 
  CalendarDaysIcon,
  CurrencyDollarIcon,
  TrophyIcon,
  DocumentTextIcon,
  PhoneIcon
} from '@heroicons/react/24/outline'

interface SalesStats {
  totalSales: number
  monthlyTarget: number
  clientsVisited: number
  reportsSubmitted: number
  callsMade: number
  targetProgress: number
}

export default function SalesDashboard() {
  const { currentUser, isAuthenticated, logout } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<SalesStats>({
    totalSales: 0,
    monthlyTarget: 50000,
    clientsVisited: 0,
    reportsSubmitted: 0,
    callsMade: 0,
    targetProgress: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    // Redirect non-sales reps
    if (currentUser?.role !== 'Sales Rep') {
      if (currentUser?.permissions?.canAccessAdmin) {
        router.push('/admin')
      } else {
        router.push('/dashboard')
      }
      return
    }

    // Load sales rep stats
    loadSalesStats()
  }, [isAuthenticated, currentUser, router])

  const loadSalesStats = async () => {
    try {
      // This would typically fetch from your API
      // For now, using mock data
      setStats({
        totalSales: 34500,
        monthlyTarget: 50000,
        clientsVisited: 23,
        reportsSubmitted: 8,
        callsMade: 45,
        targetProgress: 69
      })
    } catch (error) {
      console.error('Error loading sales stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Sales Dashboard</h1>
              <p className="text-gray-600">Welcome back, {currentUser?.name || 'Sales Rep'}!</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={async () => {
                  await logout()
                  router.push('/login')
                }}
                className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg text-gray-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Monthly Sales */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CurrencyDollarIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Monthly Sales</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${stats.totalSales.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Target Progress */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <TrophyIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Target Progress</p>
                <p className="text-2xl font-bold text-gray-900">{stats.targetProgress}%</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${stats.targetProgress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Clients Visited */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <UserGroupIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Clients Visited</p>
                <p className="text-2xl font-bold text-gray-900">{stats.clientsVisited}</p>
              </div>
            </div>
          </div>

          {/* Reports Submitted */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <DocumentTextIcon className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Reports Submitted</p>
                <p className="text-2xl font-bold text-gray-900">{stats.reportsSubmitted}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Submit Daily Report</h3>
            <p className="text-gray-600 mb-4">Record your daily sales activities and client visits.</p>
            <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg">
              Create Report
            </button>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">View Targets</h3>
            <p className="text-gray-600 mb-4">Check your monthly and quarterly sales targets.</p>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg">
              View Targets
            </button>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Client Management</h3>
            <p className="text-gray-600 mb-4">Manage your assigned clients and territories.</p>
            <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg">
              Manage Clients
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-full">
                  <CurrencyDollarIcon className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900">Sale completed - $2,500</p>
                  <p className="text-xs text-gray-500">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-full">
                  <DocumentTextIcon className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900">Daily report submitted</p>
                  <p className="text-xs text-gray-500">1 day ago</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-full">
                  <UserGroupIcon className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900">Client visit - ABC Electronics</p>
                  <p className="text-xs text-gray-500">2 days ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}