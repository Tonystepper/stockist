'use client'

import React, { useState, useEffect } from 'react'
import { 
  DocumentTextIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  CalendarDaysIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'
import { SalesReportConfig, CreateSalesReportData, ReportPeriod, SalesReportAttachment } from '@/types/sales'
import FileUploadComponent from './FileUploadComponent'

interface SalesReportSubmissionFormProps {
  salesRepId: string
  salesRepName: string
  onReportSubmitted?: () => void
}

export default function SalesReportSubmissionForm({ 
  salesRepId, 
  salesRepName, 
  onReportSubmitted 
}: SalesReportSubmissionFormProps) {
  const [config, setConfig] = useState<SalesReportConfig | null>(null)
  const [currentPeriod, setCurrentPeriod] = useState<ReportPeriod & { periodDisplay: string; reportExists: boolean } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [submittedReportId, setSubmittedReportId] = useState<string | null>(null)
  const [attachments, setAttachments] = useState<SalesReportAttachment[]>([])

  const [formData, setFormData] = useState<CreateSalesReportData>({
    salesRepId,
    submittedBy: salesRepName,
    reportPeriodStart: '',
    reportPeriodEnd: '',
    frequency: 'weekly',
    salesFigure: 0,
    activitiesCompleted: '',
    challengesFaced: '',
    achievements: '',
    nextPeriodGoals: ''
  })

  useEffect(() => {
    fetchConfigAndPeriod()
  }, [salesRepId])

  const fetchConfigAndPeriod = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Fetch current configuration
      const configResponse = await fetch('/api/admin/sales-report-config')
      if (!configResponse.ok) {
        throw new Error('Failed to fetch report configuration')
      }
      const configData = await configResponse.json()
      setConfig(configData)

      // Fetch current period for this frequency
      const periodResponse = await fetch(
        `/api/admin/sales-reports/current-period?frequency=${configData.frequency}&salesRepId=${salesRepId}`
      )
      if (!periodResponse.ok) {
        throw new Error('Failed to fetch current period')
      }
      const periodData = await periodResponse.json()
      setCurrentPeriod(periodData)

      // Update form data with period and frequency
      setFormData(prev => ({
        ...prev,
        reportPeriodStart: periodData.periodStart,
        reportPeriodEnd: periodData.periodEnd,
        frequency: configData.frequency
      }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load report configuration')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!config || !currentPeriod) {
      setError('Configuration not loaded')
      return
    }

    if (currentPeriod.reportExists) {
      setError('Report already exists for this period')
      return
    }

    if (!formData.activitiesCompleted.trim()) {
      setError('Activities completed is required')
      return
    }

    if (formData.salesFigure < 0) {
      setError('Sales figure must be a positive number')
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)

      const response = await fetch('/api/admin/sales-reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to submit report')
      }

      const submittedReport = await response.json()
      setSubmittedReportId(submittedReport.id)
      setSuccessMessage('Sales report submitted successfully! You can now add file attachments.')
      
      // Reset form
      setFormData(prev => ({
        ...prev,
        salesFigure: 0,
        activitiesCompleted: '',
        challengesFaced: '',
        achievements: '',
        nextPeriodGoals: ''
      }))

      // Refresh period status
      await fetchConfigAndPeriod()

      // Notify parent
      if (onReportSubmitted) {
        onReportSubmitted()
      }

      // Clear success message after 10 seconds (longer to allow file uploads)
      setTimeout(() => setSuccessMessage(null), 10000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit report')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getFrequencyIcon = (frequency: string) => {
    switch (frequency) {
      case 'daily': return '📅'
      case 'weekly': return '📊'
      case 'monthly': return '📈'
      case 'yearly': return '🎯'
      default: return '⏰'
    }
  }

  const getCharacterCount = (text: string, max: number) => {
    return `${text.length}/${max}`
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded w-full"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <DocumentTextIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">Submit Sales Report</h3>
            <p className="text-sm text-gray-500">
              {config && (
                <>
                  {getFrequencyIcon(config.frequency)} {config.frequency.charAt(0).toUpperCase() + config.frequency.slice(1)} report
                  {currentPeriod && ` for ${currentPeriod.periodDisplay}`}
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex">
              <CheckCircleIcon className="h-5 w-5 text-green-400" />
              <div className="ml-3">
                <p className="text-sm text-green-800">{successMessage}</p>
              </div>
            </div>
          </div>
        )}

        {currentPeriod?.reportExists && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-md p-4">
            <div className="flex">
              <CheckCircleIcon className="h-5 w-5 text-amber-400" />
              <div className="ml-3">
                <h4 className="text-sm font-medium text-amber-800">Report Already Submitted</h4>
                <p className="text-sm text-amber-700 mt-1">
                  You have already submitted a report for this {config?.frequency} period ({currentPeriod.periodDisplay}). 
                  You can view your submitted reports in the reports history section.
                </p>
              </div>
            </div>
          </div>
        )}

        {currentPeriod && !currentPeriod.reportExists && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Report Period Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <CalendarDaysIcon className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-blue-900">
                    {config?.frequency === 'daily' ? 'Report Date' : 'Report Period'}
                  </h4>
                  <p className="text-sm text-blue-700">{currentPeriod.periodDisplay}</p>
                  <p className="text-xs text-blue-600 mt-1">
                    {config?.frequency ? (config.frequency.charAt(0).toUpperCase() + config.frequency.slice(1)) : 'Weekly'} reporting frequency
                  </p>
                </div>
              </div>
            </div>

            {/* Sales Figure */}
            <div>
              <label htmlFor="salesFigure" className="block text-sm font-medium text-gray-700 mb-2">
                <CurrencyDollarIcon className="h-4 w-4 inline mr-1" />
                Sales Figure *
              </label>
              <input
                type="number"
                id="salesFigure"
                step="0.01"
                min="0"
                value={formData.salesFigure}
                onChange={(e) => handleInputChange('salesFigure', parseFloat(e.target.value) || 0)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter total sales amount"
                required
              />
            </div>

            {/* Activities Completed */}
            <div>
              <label htmlFor="activitiesCompleted" className="block text-sm font-medium text-gray-700 mb-2">
                <ChartBarIcon className="h-4 w-4 inline mr-1" />
                Activities Completed *
              </label>
              <textarea
                id="activitiesCompleted"
                rows={4}
                maxLength={1000}
                value={formData.activitiesCompleted}
                onChange={(e) => handleInputChange('activitiesCompleted', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe the key activities you completed during this period..."
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                {getCharacterCount(formData.activitiesCompleted, 1000)} characters
              </p>
            </div>

            {/* Achievements */}
            <div>
              <label htmlFor="achievements" className="block text-sm font-medium text-gray-700 mb-2">
                Achievements & Successes
              </label>
              <textarea
                id="achievements"
                rows={3}
                maxLength={500}
                value={formData.achievements}
                onChange={(e) => handleInputChange('achievements', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Highlight your key achievements and successes..."
              />
              <p className="text-xs text-gray-500 mt-1">
                {getCharacterCount(formData.achievements || '', 500)} characters
              </p>
            </div>

            {/* Challenges Faced */}
            <div>
              <label htmlFor="challengesFaced" className="block text-sm font-medium text-gray-700 mb-2">
                Challenges Faced
              </label>
              <textarea
                id="challengesFaced"
                rows={3}
                maxLength={500}
                value={formData.challengesFaced}
                onChange={(e) => handleInputChange('challengesFaced', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe any challenges or obstacles you encountered..."
              />
              <p className="text-xs text-gray-500 mt-1">
                {getCharacterCount(formData.challengesFaced || '', 500)} characters
              </p>
            </div>

            {/* Next Period Goals */}
            <div>
              <label htmlFor="nextPeriodGoals" className="block text-sm font-medium text-gray-700 mb-2">
                Goals for Next {config?.frequency ? (config.frequency.charAt(0).toUpperCase() + config.frequency.slice(1)) : 'Weekly'} Period
              </label>
              <textarea
                id="nextPeriodGoals"
                rows={3}
                maxLength={500}
                value={formData.nextPeriodGoals}
                onChange={(e) => handleInputChange('nextPeriodGoals', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Outline your goals and plans for the next reporting period..."
              />
              <p className="text-xs text-gray-500 mt-1">
                {getCharacterCount(formData.nextPeriodGoals || '', 500)} characters
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={fetchConfigAndPeriod}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Refresh
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <ClockIcon className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <DocumentTextIcon className="w-4 h-4 mr-2" />
                    Submit Report
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* File Upload Section - Show after successful submission */}
        {(submittedReportId || successMessage) && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="text-lg font-medium text-gray-900 mb-4">File Attachments</h4>
            <FileUploadComponent
              salesReportId={submittedReportId}
              uploadedBy={salesRepName}
              existingAttachments={attachments}
              onUploadSuccess={(attachment) => {
                setAttachments(prev => [...prev, attachment])
              }}
              onDeleteSuccess={(attachmentId) => {
                setAttachments(prev => prev.filter(a => a.id !== attachmentId))
              }}
              disabled={!submittedReportId}
            />
          </div>
        )}
      </div>
    </div>
  )
}