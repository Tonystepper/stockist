'use client'

import React, { useState, useRef } from 'react'
import { 
  DocumentArrowUpIcon,
  XMarkIcon,
  DocumentIcon,
  PhotoIcon,
  TableCellsIcon,
  DocumentTextIcon,
  TrashIcon,
  CloudArrowUpIcon
} from '@heroicons/react/24/outline'
import { SalesReportAttachment } from '@/types/sales'

interface FileUploadComponentProps {
  salesReportId?: string
  uploadedBy: string
  existingAttachments?: SalesReportAttachment[]
  onUploadSuccess?: (attachment: SalesReportAttachment) => void
  onDeleteSuccess?: (attachmentId: string) => void
  disabled?: boolean
}

export default function FileUploadComponent({
  salesReportId,
  uploadedBy,
  existingAttachments = [],
  onUploadSuccess,
  onDeleteSuccess,
  disabled = false
}: FileUploadComponentProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const allowedTypes = [
    'application/pdf',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    'image/gif',
    'text/csv'
  ]

  const maxFileSize = 10 * 1024 * 1024 // 10MB

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return DocumentTextIcon
    if (fileType.includes('excel') || fileType.includes('sheet') || fileType.includes('csv')) return TableCellsIcon
    if (fileType.includes('image')) return PhotoIcon
    return DocumentIcon
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const validateFile = (file: File) => {
    if (!allowedTypes.includes(file.type)) {
      return 'File type not allowed. Please upload PDF, Excel, CSV, or image files.'
    }
    if (file.size > maxFileSize) {
      return 'File size too large. Maximum size is 10MB.'
    }
    return null
  }

  const uploadFile = async (file: File) => {
    if (!salesReportId) {
      setError('Cannot upload file: Report not saved yet. Please save the report first.')
      return
    }

    const validationError = validateFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    setUploading(true)
    setError(null)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('salesReportId', salesReportId)
      formData.append('uploadedBy', uploadedBy)

      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90))
      }, 100)

      const response = await fetch('/api/admin/sales-reports/attachments', {
        method: 'POST',
        body: formData,
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to upload file')
      }

      const attachment = await response.json()
      
      if (onUploadSuccess) {
        onUploadSuccess(attachment)
      }

      // Reset progress after a short delay
      setTimeout(() => {
        setUploadProgress(0)
      }, 1000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file')
      setUploadProgress(0)
    } finally {
      setUploading(false)
    }
  }

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return
    
    const file = files[0]
    uploadFile(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    
    if (disabled) return
    
    const files = e.dataTransfer.files
    handleFileSelect(files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!disabled) {
      setDragOver(true)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }

  const deleteAttachment = async (attachmentId: string) => {
    try {
      const response = await fetch(`/api/admin/sales-reports/attachments/${attachmentId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete file')
      }

      if (onDeleteSuccess) {
        onDeleteSuccess(attachmentId)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete file')
    }
  }

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 transition-colors
          ${dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-gray-400'}
          ${uploading ? 'pointer-events-none' : ''}
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.xlsx,.xls,.csv,.jpg,.jpeg,.png,.gif"
          onChange={(e) => handleFileSelect(e.target.files)}
          disabled={disabled || uploading}
        />

        <div className="text-center">
          {uploading ? (
            <div className="space-y-3">
              <CloudArrowUpIcon className="h-12 w-12 text-blue-500 mx-auto animate-pulse" />
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-900">Uploading...</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500">{uploadProgress}%</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <DocumentArrowUpIcon className="h-12 w-12 text-gray-400 mx-auto" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {disabled ? 'Upload disabled' : 'Click to upload or drag and drop'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  PDF, Excel, CSV, or image files up to 10MB
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <div className="flex">
            <XMarkIcon className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Existing Attachments */}
      {existingAttachments.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-900">Attachments ({existingAttachments.length})</h4>
          <div className="space-y-2">
            {existingAttachments.map((attachment) => {
              const FileIcon = getFileIcon(attachment.fileType || '')
              return (
                <div
                  key={attachment.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex items-center space-x-3">
                    <FileIcon className="h-8 w-8 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{attachment.fileName}</p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(attachment.fileSize || 0)} • 
                        Uploaded {new Date(attachment.uploadDate).toLocaleDateString()}
                        {attachment.uploadedBy && ` by ${attachment.uploadedBy}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <a
                      href={attachment.filePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View
                    </a>
                    <button
                      onClick={() => deleteAttachment(attachment.id)}
                      className="text-red-600 hover:text-red-800 p-1"
                      title="Delete attachment"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Upload Instructions */}
      {!salesReportId && (
        <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
          <p className="text-sm text-amber-800">
            💡 <strong>Tip:</strong> Save your report first to enable file attachments
          </p>
        </div>
      )}
    </div>
  )
}