'use client'

import { useState, useEffect, useRef } from 'react'
import { formatCurrency } from '@/lib/currency'

interface SalesRepPerformance {
  rep_id: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  region: string | null
  monthly_target: number
  quarterly_target: number
  annual_target: number
  current_month_sales: number
  current_quarter_sales: number
  current_year_sales: number
  total_lifetime_sales: number
  total_transactions: number
  total_commission_earned: number
  commission_rate: number
  last_sale_date: string | null
  status: 'active' | 'inactive'
}

interface SalesAnalytics {
  totalSalesReps: number
  totalSales: number
  totalCommissions: number
  averageMonthlyPerformance: number
}

export default function SalesPerformanceTracking() {
  const [performances, setPerformances] = useState<SalesRepPerformance[]>([])
  const [filteredPerformances, setFilteredPerformances] = useState<SalesRepPerformance[]>([])
  const [analytics, setAnalytics] = useState<SalesAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchSalesData()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [performances, searchQuery])

  const applyFilters = () => {
    let filtered = [...performances]
    const query = searchQuery.trim().toLowerCase()
    if (query) {
      filtered = filtered.filter(perf =>
        perf.region?.toLowerCase().includes(query) ||
        `${perf.first_name} ${perf.last_name}`.toLowerCase().includes(query) ||
        perf.email.toLowerCase().includes(query)
      )
    }
    setFilteredPerformances(filtered)
  }

  const fetchSalesData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/sales/analytics')
      
      if (!response.ok) {
        throw new Error(`Failed to fetch sales data`)
      }

      const result = await response.json()
      
      if (result.success) {
        const parsedData = result.data.map((perf: any) => {
          const nameParts = perf.full_name ? perf.full_name.split(' ') : ['', '']
          return {
            ...perf,
            first_name: nameParts[0] || '',
            last_name: nameParts.slice(1).join(' ') || ''
          }
        })
        setPerformances(parsedData)
        setFilteredPerformances(parsedData)
        setAnalytics(result.summary)
      } else {
        setError(result.error || 'Failed to load sales data')
      }
    } catch (err) {
      setError('Failed to load sales data')
    } finally {
      setLoading(false)
    }
  }

  const calculateAchievementPercentage = (actual: number, target: number) => {
    if (target === 0) return 0
    return Math.round((actual / target) * 100)
  }

  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 100) return 'text-green-600'
    if (percentage >= 75) return 'text-yellow-600'
    if (percentage >= 50) return 'text-orange-600'
    return 'text-red-600'
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchSalesData}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Performance Tracking</h2>
        <p className="mt-1 text-sm text-gray-600">Monitor and analyze sales representative performance metrics</p>
      </div>

      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-600">Total Sales Reps</p>
            <p className="text-2xl font-bold text-gray-900">{analytics.totalSalesReps}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-600">Total Sales</p>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(analytics.totalSales)}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-600">Avg Monthly Performance</p>
            <p className="text-2xl font-bold text-purple-600">{formatCurrency(analytics.averageMonthlyPerformance)}</p>
          </div>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name or region..."
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sales Rep</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Region</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monthly</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quarterly</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Annual</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lifetime</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPerformances.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No sales representatives found
                  </td>
                </tr>
              ) : (
                filteredPerformances.map((perf) => {
                  const monthlyPercentage = calculateAchievementPercentage(perf.current_month_sales, perf.monthly_target)
                  return (
                    <tr key={perf.rep_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{perf.first_name} {perf.last_name}</div>
                        <div className="text-sm text-gray-500">{perf.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{perf.region || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium">{formatCurrency(perf.current_month_sales)}</div>
                        <div className={`text-xs ${getPerformanceColor(monthlyPercentage)}`}>
                          {monthlyPercentage}% of {formatCurrency(perf.monthly_target)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{formatCurrency(perf.current_quarter_sales)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{formatCurrency(perf.current_year_sales)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{formatCurrency(perf.total_lifetime_sales)}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
