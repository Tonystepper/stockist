'use client'

import { useState, useEffect } from 'react'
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

export default function SalesManagementPage() {
  const [performances, setPerformances] = useState<SalesRepPerformance[]>([])
  const [analytics, setAnalytics] = useState<SalesAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSalesData()
  }, [])

  const fetchSalesData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/sales/analytics')
      
      if (!response.ok) {
        throw new Error('Failed to fetch sales data')
      }

      const result = await response.json()
      
      if (result.success) {
        setPerformances(result.data)
        setAnalytics(result.summary)
      } else {
        setError(result.error || 'Failed to load sales data')
      }
    } catch (err) {
      console.error('Error fetching sales data:', err)
      setError('Failed to load sales data')
    } finally {
      setLoading(false)
    }
  }

  const getTargetAchievementPercentage = (actual: number, target: number) => {
    return target > 0 ? (actual / target) * 100 : 0
  }

  const getPerformanceStatus = (percentage: number) => {
    if (percentage >= 100) return { color: 'text-green-600', status: 'Exceeding Target' }
    if (percentage >= 80) return { color: 'text-blue-600', status: 'On Track' }
    if (percentage >= 50) return { color: 'text-yellow-600', status: 'Below Target' }
    return { color: 'text-red-600', status: 'Needs Attention' }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">{error}</p>
          <button 
            onClick={fetchSalesData}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales Management Dashboard</h1>
        <p className="text-gray-600">Monitor sales representative performance and target achievement</p>
      </div>

      {/* Analytics Summary */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Total Sales Reps</h3>
            <p className="text-2xl font-bold text-gray-900">{analytics.totalSalesReps}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Total Sales</h3>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.totalSales)}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Total Commissions</h3>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.totalCommissions)}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Avg Monthly Performance</h3>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.averageMonthlyPerformance)}</p>
          </div>
        </div>
      )}

      {/* Sales Rep Performance Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Sales Representative Performance</h2>
        </div>
        
        {performances.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No sales representatives found. Sales reps will appear here once distributors start placing orders.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sales Rep
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Region
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Monthly Target
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Month Sales
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Achievement %
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Sales
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Commission Earned
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {performances.map((perf) => {
                  const monthlyAchievement = getTargetAchievementPercentage(perf.current_month_sales, perf.monthly_target)
                  const status = getPerformanceStatus(monthlyAchievement)
                  
                  return (
                    <tr key={perf.rep_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {perf.first_name} {perf.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{perf.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {perf.region || 'Not specified'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(perf.monthly_target)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(perf.current_month_sales)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {monthlyAchievement.toFixed(1)}%
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              monthlyAchievement >= 100 ? 'bg-green-600' : 
                              monthlyAchievement >= 80 ? 'bg-blue-600' : 
                              monthlyAchievement >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${Math.min(monthlyAchievement, 100)}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${status.color}`}>
                          {status.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(perf.total_lifetime_sales)}
                        <div className="text-xs text-gray-500">
                          {perf.total_transactions} transactions
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(perf.total_commission_earned)}
                        <div className="text-xs text-gray-500">
                          {perf.commission_rate}% rate
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}