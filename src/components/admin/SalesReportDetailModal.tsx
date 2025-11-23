'use client'

import React, { useState, useEffect } from 'react'
import { 
  XMarkIcon,
  CalendarDaysIcon,
  CurrencyDollarIcon,
  UserIcon,
  DocumentTextIcon,
  PaperClipIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { SalesReport, SalesReportAttachment, UpdateSalesReportData } from '@/types/sales'

interface SalesReportDetailModalProps {
  report: SalesReport
  isOpen: boolean
  onClose: () => void
  onUpdate?: (reportId: string, updates: UpdateSalesReportData) => void
}

export default function SalesReportDetailModal({ 
  report, 
  isOpen, 
  onClose, 
  onUpdate 
}: SalesReportDetailModalProps) {
  const [attachments, setAttachments] = useState<SalesReportAttachment[]>([])
  const [loadingAttachments, setLoadingAttachments] = useState(false)
  const [adminFeedback, setAdminFeedback] = useState(report.adminFeedback || '')
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    if (isOpen && report.id) {
      fetchAttachments()
    }
  }, [isOpen, report.id])

  const fetchAttachments = async () => {
    try {
      setLoadingAttachments(true)
      console.log('🔍 Fetching attachments for report ID:', report.id)
      const response = await fetch(`/api/admin/sales-reports/attachments?salesReportId=${report.id}`)
      console.log('📡 Attachments response status:', response.status)
      if (response.ok) {
        const data = await response.json()
        console.log('📎 Attachments data:', data)
        setAttachments(data)
      } else {
        const error = await response.text()
        console.error('❌ Failed to fetch attachments:', error)
      }
    } catch (error) {
      console.error('Error fetching attachments:', error)
    } finally {
      setLoadingAttachments(false)
    }
  }

  const handleRatingUpdate = async (newRating: string) => {
    if (!onUpdate) return

    try {
      setIsUpdating(true)
      await onUpdate(report.id, {
        adminRating: newRating,
        adminFeedback: adminFeedback.trim() || undefined,
        reviewedBy: 'admin' // In real app, this would come from auth context
      })
      onClose()
    } catch (error) {
      console.error('Error updating report:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      submitted: { color: 'bg-blue-100 text-blue-800', icon: DocumentTextIcon },
      reviewed: { color: 'bg-yellow-100 text-yellow-800', icon: EyeIcon },
      approved: { color: 'bg-green-100 text-green-800', icon: CheckCircleIcon },
      rejected: { color: 'bg-red-100 text-red-800', icon: XCircleIcon }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.submitted
    const Icon = config.icon

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        <Icon className="w-4 h-4 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <DocumentTextIcon className="h-6 w-6 text-blue-600" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">Sales Report Details</h3>
              <p className="text-sm text-gray-500">{report.submittedBy}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="space-y-6">
            {/* Status and Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-900">Status</label>
                  <div className="mt-1">
                    {getStatusBadge(report.status)}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900">
                    {report.frequency === 'daily' ? 'Report Date' : 'Report Period'}
                  </label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <CalendarDaysIcon className="h-4 w-4 mr-2 text-gray-400" />
                    {report.frequency === 'daily' 
                      ? new Date(report.reportPeriodStart).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })
                      : (report.periodDisplay || `${report.reportPeriodStart} to ${report.reportPeriodEnd}`)
                    }
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900">Sales Figure</label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <CurrencyDollarIcon className="h-4 w-4 mr-2 text-gray-400" />
                    {formatCurrency(report.salesFigure)}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900">Frequency</label>
                  <div className="mt-1 text-sm text-gray-900 capitalize">
                    {report.frequency}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-900">Submitted By</label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <UserIcon className="h-4 w-4 mr-2 text-gray-400" />
                    {report.submittedBy}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900">Submitted At</label>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <ClockIcon className="h-4 w-4 mr-2 text-gray-400" />
                    {formatDate(report.submittedAt)}
                  </div>
                </div>

                {report.reviewedAt && (
                  <div>
                    <label className="block text-sm font-bold text-gray-900">Reviewed At</label>
                    <div className="mt-1 flex items-center text-sm text-gray-900">
                      <ClockIcon className="h-4 w-4 mr-2 text-gray-400" />
                      {formatDate(report.reviewedAt)}
                    </div>
                  </div>
                )}

                {report.reviewedBy && (
                  <div>
                    <label className="block text-sm font-bold text-gray-900">Reviewed By</label>
                    <div className="mt-1 text-sm text-gray-900">
                      {report.reviewedBy}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Report Content */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-900">Activities Completed</label>
                <div className="mt-1 p-3 bg-gray-50 rounded-md">
                  <p className="text-sm text-gray-900 whitespace-pre-wrap">{report.activitiesCompleted}</p>
                </div>
              </div>

              {report.achievements && (
                <div>
                  <label className="block text-sm font-bold text-gray-900">Achievements</label>
                  <div className="mt-1 p-3 bg-green-50 rounded-md">
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">{report.achievements}</p>
                  </div>
                </div>
              )}

              {report.challengesFaced && (
                <div>
                  <label className="block text-sm font-bold text-gray-900">Challenges Faced</label>
                  <div className="mt-1 p-3 bg-amber-50 rounded-md">
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">{report.challengesFaced}</p>
                  </div>
                </div>
              )}

              {report.nextPeriodGoals && (
                <div>
                  <label className="block text-sm font-bold text-gray-900">Next Period Goals</label>
                  <div className="mt-1 p-3 bg-blue-50 rounded-md">
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">{report.nextPeriodGoals}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Attachments */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-3">
                <PaperClipIcon className="h-4 w-4 inline mr-1" />
                Attachments ({attachments.length})
              </label>
              {loadingAttachments ? (
                <div className="text-sm text-gray-500">Loading attachments...</div>
              ) : attachments.length > 0 ? (
                <div className="space-y-2">
                  {attachments.map((attachment) => (
                    <div
                      key={attachment.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <div className="flex items-center space-x-3">
                        <PaperClipIcon className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{attachment.fileName}</p>
                          <p className="text-xs text-gray-500">
                            {formatFileSize(attachment.fileSize || 0)} • 
                            Uploaded {new Date(attachment.uploadDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <a
                        href={attachment.filePath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        View
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500">No attachments</div>
              )}
            </div>

            {/* Admin Feedback */}
            <div>
              <label htmlFor="adminFeedback" className="block text-sm font-bold text-gray-900">
                Admin Feedback
              </label>
              <div className="mt-1">
                <textarea
                  id="adminFeedback"
                  rows={4}
                  value={adminFeedback}
                  onChange={(e) => setAdminFeedback(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Provide feedback for the sales representative..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
            >
              Close
            </button>
            
            {onUpdate && (
              <div className="flex space-x-3">
                <button
                  onClick={() => handleRatingUpdate('rejected')}
                  disabled={isUpdating}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
                >
                  {isUpdating ? 'Updating...' : 'Rejected'}
                </button>
                <button
                  onClick={() => handleRatingUpdate('not-satisfied')}
                  disabled={isUpdating}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50"
                >
                  {isUpdating ? 'Updating...' : 'Not Satisfied'}
                </button>
                <button
                  onClick={() => handleRatingUpdate('satisfied')}
                  disabled={isUpdating}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded text-white bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50"
                >
                  {isUpdating ? 'Updating...' : 'Satisfied'}
                </button>
                <button
                  onClick={() => handleRatingUpdate('well-done')}
                  disabled={isUpdating}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                >
                  {isUpdating ? 'Updating...' : 'Well Done'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}