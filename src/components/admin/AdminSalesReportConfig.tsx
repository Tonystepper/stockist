'use client'

import React, { useState, useEffect } from 'react'
import { 
  ClockIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline'
import { SalesReportConfig } from '@/types/sales'

interface AdminSalesReportConfigProps {
  onConfigUpdate?: (config: SalesReportConfig) => void
}

export default function AdminSalesReportConfig({ onConfigUpdate }: AdminSalesReportConfigProps) {
  const [config, setConfig] = useState<SalesReportConfig | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [selectedFrequency, setSelectedFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly')

  const frequencyOptions = [
    { value: 'daily', label: 'Daily', description: 'Sales reps submit reports every day' },
    { value: 'weekly', label: 'Weekly', description: 'Sales reps submit reports every week' },
    { value: 'monthly', label: 'Monthly', description: 'Sales reps submit reports every month' },
    { value: 'yearly', label: 'Yearly', description: 'Sales reps submit reports annually' }
  ] as const

  useEffect(() => {
    fetchConfig()
  }, [])

  const fetchConfig = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/admin/sales-report-config')
      if (!response.ok) {
        throw new Error('Failed to fetch configuration')
      }
      const data = await response.json()
      setConfig(data)
      setSelectedFrequency(data.frequency)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch configuration')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveConfig = async () => {
    try {
      setIsSaving(true)
      setError(null)
      setSuccessMessage(null)

      const response = await fetch('/api/admin/sales-report-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          frequency: selectedFrequency,
          createdBy: 'admin' // In a real app, this would come from auth context
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update configuration')
      }

      const updatedConfig = await response.json()
      setConfig(updatedConfig)
      setSuccessMessage('Report frequency updated successfully! All sales reps will now submit reports based on the new schedule.')
      
      // Notify parent component
      if (onConfigUpdate) {
        onConfigUpdate(updatedConfig)
      }

      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(null), 5000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update configuration')
    } finally {
      setIsSaving(false)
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

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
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
            <Cog6ToothIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">Sales Report Configuration</h3>
            <p className="text-sm text-gray-500">
              Configure how frequently sales representatives must submit their reports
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

        <div className="space-y-6">
          {/* Current Configuration */}
          {config && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="text-2xl">{getFrequencyIcon(config.frequency)}</div>
                <div>
                  <h4 className="text-sm font-medium text-blue-900">Current Configuration</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Reports are currently set to <span className="font-semibold">{config.frequency}</span> frequency.
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Last updated: {new Date(config.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Frequency Selection */}
          <div>
            <label className="text-base font-medium text-gray-900">Report Frequency</label>
            <p className="text-sm leading-5 text-gray-500 mb-4">
              Choose how often sales representatives should submit their reports
            </p>
            <fieldset className="space-y-4">
              {frequencyOptions.map((option) => (
                <div key={option.value} className="relative flex items-start">
                  <div className="flex items-center h-5">
                    <input
                      id={option.value}
                      name="frequency"
                      type="radio"
                      className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
                      checked={selectedFrequency === option.value}
                      onChange={() => setSelectedFrequency(option.value)}
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor={option.value} className="font-medium text-gray-700 cursor-pointer">
                      <span className="mr-2">{getFrequencyIcon(option.value)}</span>
                      {option.label}
                    </label>
                    <p className="text-gray-500">{option.description}</p>
                  </div>
                </div>
              ))}
            </fieldset>
          </div>

          {/* Impact Notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-amber-400" />
              <div className="ml-3">
                <h4 className="text-sm font-medium text-amber-800">Important Notice</h4>
                <p className="text-sm text-amber-700 mt-1">
                  Changing the report frequency will affect all sales representatives immediately. 
                  They will be required to submit reports according to the new schedule.
                </p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSaveConfig}
              disabled={isSaving || selectedFrequency === config?.frequency}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <>
                  <ClockIcon className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <CheckCircleIcon className="w-4 h-4 mr-2" />
                  {selectedFrequency === config?.frequency ? 'Configuration Saved' : 'Update Configuration'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}