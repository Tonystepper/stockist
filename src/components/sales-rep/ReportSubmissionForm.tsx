'use client'

import { useState, useEffect } from 'react'
import { XMarkIcon, DocumentArrowUpIcon, TrashIcon, DocumentIcon } from '@heroicons/react/24/outline'

interface ReportSubmissionFormProps {
  salesRepId: string
  onSuccess: () => void
  onCancel: () => void
}

interface AttachmentFile {
  file: File
  preview?: string
}

export default function ReportSubmissionForm({ salesRepId, onSuccess, onCancel }: ReportSubmissionFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [frequency, setFrequency] = useState<string>('weekly')
  const [attachments, setAttachments] = useState<AttachmentFile[]>([])
  const [uploadError, setUploadError] = useState<string>('')
  const [formData, setFormData] = useState({
    reportPeriodStart: '',
    reportPeriodEnd: '',
    totalSales: '',
    newCustomers: '',
    activitiesCount: '',
    challenges: '',
    achievements: '',
    nextPeriodPlans: ''
  })

  useEffect(() => {
    // Fetch the frequency configuration
    const fetchFrequency = async () => {
      try {
        const response = await fetch('/api/admin/sales-report-config')
        if (response.ok) {
          const config = await response.json()
          setFrequency(config.frequency || 'weekly')
        }
      } catch (err) {
        console.error('Error fetching frequency:', err)
      }
    }
    fetchFrequency()
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    setUploadError('')
    const newAttachments: AttachmentFile[] = []
    const maxSize = 10 * 1024 * 1024 // 10MB

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      if (file.size > maxSize) {
        setUploadError(`${file.name} exceeds 10MB limit`)
        continue
      }

      // Check if image to create preview
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setAttachments(prev => [...prev, { file, preview: reader.result as string }])
        }
        reader.readAsDataURL(file)
      } else {
        newAttachments.push({ file })
      }
    }

    if (newAttachments.length > 0) {
      setAttachments(prev => [...prev, ...newAttachments])
    }
  }

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // First, create the report
      const response = await fetch(`/api/sales-rep/${salesRepId}/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          totalSales: parseFloat(formData.totalSales) || 0,
          newCustomers: parseInt(formData.newCustomers) || 0,
          activitiesCount: parseInt(formData.activitiesCount) || 0,
          status: 'submitted'
        })
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.error || 'Failed to submit report')
        return
      }

      // If report created successfully and there are attachments, upload them
      if (attachments.length > 0 && result.data?.id) {
        const reportId = result.data.id

        for (const attachment of attachments) {
          const formData = new FormData()
          formData.append('file', attachment.file)
          formData.append('reportId', reportId.toString())
          formData.append('uploadedBy', salesRepId)

          try {
            await fetch(`/api/sales-rep/${salesRepId}/reports/attachments`, {
              method: 'POST',
              body: formData
            })
          } catch (uploadErr) {
            console.error('Error uploading attachment:', uploadErr)
            // Continue uploading other files even if one fails
          }
        }
      }

      onSuccess()
    } catch (err) {
      console.error('Error submitting report:', err)
      setError('An error occurred while submitting the report')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Submit Sales Report</h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Report Period or Date */}
          {frequency === 'daily' ? (
            <div>
              <label htmlFor="reportDate" className="block text-sm font-medium text-gray-700 mb-2">
                Report Date *
              </label>
              <input
                type="date"
                id="reportDate"
                value={formData.reportPeriodStart}
                onChange={(e) => {
                  handleChange('reportPeriodStart', e.target.value)
                  handleChange('reportPeriodEnd', e.target.value)
                }}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reportPeriodStart" className="block text-sm font-medium text-gray-700 mb-2">
                  Period Start Date *
                </label>
                <input
                  type="date"
                  id="reportPeriodStart"
                  value={formData.reportPeriodStart}
                  onChange={(e) => handleChange('reportPeriodStart', e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label htmlFor="reportPeriodEnd" className="block text-sm font-medium text-gray-700 mb-2">
                  Period End Date *
                </label>
                <input
                  type="date"
                  id="reportPeriodEnd"
                  value={formData.reportPeriodEnd}
                  onChange={(e) => handleChange('reportPeriodEnd', e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="totalSales" className="block text-sm font-medium text-gray-700 mb-2">
                Total Sales (KES)
              </label>
              <input
                type="number"
                id="totalSales"
                value={formData.totalSales}
                onChange={(e) => handleChange('totalSales', e.target.value)}
                step="0.01"
                min="0"
                placeholder="0.00"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="newCustomers" className="block text-sm font-medium text-gray-700 mb-2">
                New Customers
              </label>
              <input
                type="number"
                id="newCustomers"
                value={formData.newCustomers}
                onChange={(e) => handleChange('newCustomers', e.target.value)}
                min="0"
                placeholder="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="activitiesCount" className="block text-sm font-medium text-gray-700 mb-2">
                Activities Count
              </label>
              <input
                type="number"
                id="activitiesCount"
                value={formData.activitiesCount}
                onChange={(e) => handleChange('activitiesCount', e.target.value)}
                min="0"
                placeholder="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Achievements */}
          <div>
            <label htmlFor="achievements" className="block text-sm font-medium text-gray-700 mb-2">
              Achievements
            </label>
            <textarea
              id="achievements"
              value={formData.achievements}
              onChange={(e) => handleChange('achievements', e.target.value)}
              rows={4}
              placeholder="Describe your key achievements during this period..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Challenges */}
          <div>
            <label htmlFor="challenges" className="block text-sm font-medium text-gray-700 mb-2">
              Challenges
            </label>
            <textarea
              id="challenges"
              value={formData.challenges}
              onChange={(e) => handleChange('challenges', e.target.value)}
              rows={4}
              placeholder="Describe any challenges faced..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Next Period Plans */}
          <div>
            <label htmlFor="nextPeriodPlans" className="block text-sm font-medium text-gray-700 mb-2">
              Plans for Next Period
            </label>
            <textarea
              id="nextPeriodPlans"
              value={formData.nextPeriodPlans}
              onChange={(e) => handleChange('nextPeriodPlans', e.target.value)}
              rows={4}
              placeholder="Outline your plans for the next reporting period..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* File Attachments */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DocumentArrowUpIcon className="h-4 w-4 inline mr-1" />
              Supporting Documents
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
              <input
                type="file"
                id="fileUpload"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.csv"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label
                htmlFor="fileUpload"
                className="cursor-pointer flex flex-col items-center"
              >
                <DocumentArrowUpIcon className="h-12 w-12 text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">
                  Click to upload or drag and drop
                </span>
                <span className="text-xs text-gray-500 mt-1">
                  PDF, Word, Excel, Images, CSV (Max 10MB per file)
                </span>
              </label>
            </div>

            {uploadError && (
              <p className="mt-2 text-sm text-red-600">{uploadError}</p>
            )}

            {/* Uploaded Files List */}
            {attachments.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium text-gray-700">
                  Attached Files ({attachments.length})
                </p>
                {attachments.map((attachment, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      {attachment.preview ? (
                        <img
                          src={attachment.preview}
                          alt="Preview"
                          className="h-10 w-10 object-cover rounded"
                        />
                      ) : (
                        <DocumentIcon className="h-10 w-10 text-gray-400" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {attachment.file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(attachment.file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      className="ml-2 p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
