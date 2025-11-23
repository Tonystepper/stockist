'use client'

import React, { useState, useEffect } from 'react'
import { 
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  CalendarDaysIcon,
  PaperClipIcon,
  XMarkIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { SalesReport, SalesReportStats, SalesReportFilter } from '@/types/sales'
import SalesReportDetailModal from './SalesReportDetailModal'

interface AdminSalesReportsViewProps {
  onReportSelect?: (report: SalesReport) => void
}

export default function AdminSalesReportsView({ onReportSelect }: AdminSalesReportsViewProps) {
  const [reports, setReports] = useState<SalesReport[]>([])
  const [stats, setStats] = useState<SalesReportStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalReports, setTotalReports] = useState(0)

  const [filters, setFilters] = useState<SalesReportFilter>({})
  const [showFilters, setShowFilters] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const [selectedReport, setSelectedReport] = useState<SalesReport | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'submitted', label: 'Submitted' },
    { value: 'reviewed', label: 'Reviewed' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' }
  ]

  const frequencyOptions = [
    { value: '', label: 'All Frequencies' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' }
  ]

  useEffect(() => {
    fetchReports()
    fetchStats()
  }, [currentPage, filters, searchTerm])

  const fetchReports = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
        ...(filters.status && { status: filters.status }),
        ...(filters.rating && { rating: filters.rating }),
        ...(filters.frequency && { frequency: filters.frequency }),
        ...(filters.salesRepId && { salesRepId: filters.salesRepId }),
        ...(filters.regionId && { regionId: filters.regionId }),
        ...(searchTerm && { search: searchTerm })
      })

      const response = await fetch(`/api/admin/sales-reports?${params}`)
      if (!response.ok) {
        throw new Error('Failed to fetch sales reports')
      }

      const data = await response.json()
      setReports(data.reports || [])
      setTotalPages(data.totalPages || 0)
      setTotalReports(data.total || 0)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sales reports')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/sales-reports/stats')
      if (!response.ok) {
        throw new Error('Failed to fetch statistics')
      }
      const result = await response.json()
      setStats(result.data || null)
    } catch (err) {
      console.error('Error fetching stats:', err)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      submitted: { color: 'bg-blue-100 text-blue-800', icon: DocumentTextIcon },
      reviewed: { color: 'bg-yellow-100 text-yellow-800', icon: EyeIcon },
      approved: { color: 'bg-green-100 text-green-800', icon: DocumentTextIcon },
      rejected: { color: 'bg-red-100 text-red-800', icon: DocumentTextIcon }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.submitted
    const Icon = config.icon

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <button
            onClick={() => setFilters({})}
            className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-left transition-all hover:shadow-md hover:scale-105 ${
              !filters.rating ? 'ring-2 ring-blue-500' : ''
            }`}
          >
            <div className="flex items-center">
              <ClockIcon className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Processing</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.processing || 0}</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setFilters(prev => ({ ...prev, rating: 'rejected', status: undefined }))}
            className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-left transition-all hover:shadow-md hover:scale-105 ${
              filters.rating === 'rejected' ? 'ring-2 ring-red-500' : ''
            }`}
          >
            <div className="flex items-center">
              <DocumentTextIcon className="h-8 w-8 text-red-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Rejected</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.byRating?.rejected || 0}</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setFilters(prev => ({ ...prev, rating: 'not-satisfied', status: undefined }))}
            className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-left transition-all hover:shadow-md hover:scale-105 ${
              filters.rating === 'not-satisfied' ? 'ring-2 ring-orange-500' : ''
            }`}
          >
            <div className="flex items-center">
              <ChartBarIcon className="h-8 w-8 text-orange-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Not Satisfied</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.byRating?.['not-satisfied'] || 0}</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setFilters(prev => ({ ...prev, rating: 'satisfied', status: undefined }))}
            className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-left transition-all hover:shadow-md hover:scale-105 ${
              filters.rating === 'satisfied' ? 'ring-2 ring-yellow-500' : ''
            }`}
          >
            <div className="flex items-center">
              <CurrencyDollarIcon className="h-8 w-8 text-yellow-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Satisfied</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.byRating?.satisfied || 0}</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setFilters(prev => ({ ...prev, rating: 'well-done', status: undefined }))}
            className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-left transition-all hover:shadow-md hover:scale-105 ${
              filters.rating === 'well-done' ? 'ring-2 ring-green-500' : ''
            }`}
          >
            <div className="flex items-center">
              <DocumentTextIcon className="h-8 w-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Well Done</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.byRating?.['well-done'] || 0}</p>
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          {filters.rating && (
            <button
              onClick={() => setFilters({})}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <XMarkIcon className="h-4 w-4 mr-2" />
              Clear Filter
            </button>
          )}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                <select
                  value={filters.frequency || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, frequency: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {frequencyOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={filters.periodStart || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, periodStart: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={filters.periodEnd || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, periodEnd: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            {filters.rating ? (
              <>
                {filters.rating === 'rejected' && 'Rejected Reports'}
                {filters.rating === 'not-satisfied' && 'Not Satisfied Reports'}
                {filters.rating === 'satisfied' && 'Satisfied Reports'}
                {filters.rating === 'well-done' && 'Well Done Reports'}
                {' '}({totalReports})
              </>
            ) : (
              <>Processing - New Sales Reports ({totalReports})</>
            )}
          </h3>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border-b border-red-200">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {isLoading ? (
          <div className="p-8">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        ) : reports.length === 0 ? (
          <div className="p-8 text-center">
            <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No sales reports found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {reports.map((report) => (
              <div key={report.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h4 className="text-sm font-medium text-gray-900">
                        {report.submittedBy}
                      </h4>
                      {getStatusBadge(report.status)}
                    </div>
                    
                    <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center">
                        <CalendarDaysIcon className="h-4 w-4 mr-1" />
                        {report.periodDisplay || `${formatDate(report.reportPeriodStart)} - ${formatDate(report.reportPeriodEnd)}`}
                      </span>
                      <span className="flex items-center">
                        <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                        {formatCurrency(report.salesFigure)}
                      </span>
                      <span className="capitalize">{report.frequency}</span>
                      {report.attachmentCount && report.attachmentCount > 0 && (
                        <span className="flex items-center text-blue-600">
                          <PaperClipIcon className="h-4 w-4 mr-1" />
                          {report.attachmentCount} file{report.attachmentCount > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                      {report.activitiesCompleted}
                    </p>

                    {report.adminFeedback && (
                      <div className="mt-2 bg-blue-50 border border-blue-200 rounded p-2">
                        <p className="text-xs text-blue-800">
                          <strong>Admin Feedback:</strong> {report.adminFeedback}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="ml-4 flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setSelectedReport(report)
                        setShowDetailModal(true)
                      }}
                      className="inline-flex items-center px-3 py-1 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <EyeIcon className="h-3 w-3 mr-1" />
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 text-sm rounded text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 text-sm rounded text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedReport && (
        <SalesReportDetailModal
          report={selectedReport}
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false)
            setSelectedReport(null)
          }}
          onUpdate={async (reportId, updates) => {
            try {
              // Make API call to update the report
              const response = await fetch(`/api/admin/sales-reports/${reportId}`, {
                method: 'PATCH',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(updates),
              })

              if (!response.ok) {
                throw new Error('Failed to update sales report')
              }

              // Refresh the reports list and stats
              await Promise.all([
                fetchReports(),
                fetchStats()
              ])

              setShowDetailModal(false)
              setSelectedReport(null)
            } catch (error) {
              console.error('Error updating report:', error)
              alert('Failed to update sales report')
            }
          }}
        />
      )}
    </div>
  )
}