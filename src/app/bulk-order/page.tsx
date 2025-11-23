'use client'

import { useState, useRef } from 'react'
import { CloudArrowUpIcon, DocumentArrowDownIcon, CheckCircleIcon, ExclamationTriangleIcon, XCircleIcon } from '@heroicons/react/24/outline'
import { BulkOrderItem, BulkOrderValidationError } from '@/types/pricing'
import { validateBulkOrderProduct, addToCart } from '@/lib/mockData'

export default function BulkOrderPage() {
  const [dragActive, setDragActive] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [validationResults, setValidationResults] = useState<BulkOrderValidationError[]>([])
  const [validItems, setValidItems] = useState<BulkOrderItem[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const downloadTemplate = (format: 'csv' | 'xlsx') => {
    const templateData = [
      ['Product ID', 'Quantity', 'Notes'],
      ['1', '10', 'Standard wireless headphones'],
      ['2', '5', 'Smart home hub'],
      ['3', '2', 'Bluetooth speakers']
    ]

    if (format === 'csv') {
      const csvContent = templateData.map(row => row.join(',')).join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'bulk_order_template.csv'
      a.click()
      window.URL.revokeObjectURL(url)
    } else {
      // For XLSX, we'll simulate the download (in a real app, you'd use a library like SheetJS)
      alert('XLSX template download would be implemented with a library like SheetJS in a real application')
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = async (file: File) => {
    setFile(file)
    setIsProcessing(true)
    setValidationResults([])
    setValidItems([])

    // Simulate file processing
    setTimeout(() => {
      processFile(file)
      setIsProcessing(false)
    }, 1500)
  }

  const processFile = (file: File) => {
    // In a real app, you'd parse the CSV/XLSX file here
    // For demo purposes, we'll simulate validation results
    const mockFileContent: BulkOrderItem[] = [
      { productId: '1', quantity: 10, notes: 'Standard order' },
      { productId: 'INVALID-ID', quantity: 5, notes: 'This will fail' },
      { productId: '2', quantity: 1, notes: 'Below MOQ' },
      { productId: '3', quantity: 100, notes: 'Exceeds stock' },
      { productId: '4', quantity: 5, notes: 'Valid order' }
    ]

    const errors: BulkOrderValidationError[] = []
    const valid: BulkOrderItem[] = []

    mockFileContent.forEach((item, index) => {
      const validation = validateBulkOrderProduct(item.productId)
      const row = index + 2 // Account for header row

      if (!validation.valid) {
        errors.push({
          row,
          productId: item.productId,
          error: 'Product ID not found in catalog',
          severity: 'error'
        })
      } else if (validation.moq && item.quantity < validation.moq) {
        errors.push({
          row,
          productId: item.productId,
          error: `Quantity ${item.quantity} is below minimum order quantity (${validation.moq})`,
          severity: 'error'
        })
      } else if (validation.stock && item.quantity > validation.stock) {
        errors.push({
          row,
          productId: item.productId,
          error: `Quantity ${item.quantity} exceeds available stock (${validation.stock})`,
          severity: 'warning'
        })
      } else {
        valid.push(item)
      }
    })

    setValidationResults(errors)
    setValidItems(valid)
  }

  const addValidItemsToCart = () => {
    const cartItems = validItems.map((item, index) => {
      const validation = validateBulkOrderProduct(item.productId)
      return {
        id: Date.now() + index,
        productId: parseInt(item.productId), // Convert string to number
        productName: validation.productName || `Product ${item.productId}`,
        quantity: item.quantity,
        price: 99.99, // In real app, get current price
        image: '/api/placeholder/300/300'
      }
    })

    addToCart(cartItems)
    alert(`Added ${validItems.length} items to cart successfully!`)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Bulk Order Upload</h1>
        <p className="text-gray-600">
          Upload your order in CSV or XLSX format for quick bulk ordering. Download our template to get started.
        </p>
      </div>

      {/* Template Download */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Download Template</h2>
        <p className="text-gray-600 mb-4">
          Start with our template that includes the required columns: SKU, Quantity, and optional Notes.
        </p>
        <div className="flex space-x-4">
          <button
            onClick={() => downloadTemplate('csv')}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            <DocumentArrowDownIcon className="w-5 h-5" />
            <span>Download CSV Template</span>
          </button>
          <button
            onClick={() => downloadTemplate('xlsx')}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            <DocumentArrowDownIcon className="w-5 h-5" />
            <span>Download XLSX Template</span>
          </button>
        </div>
      </div>

      {/* Upload Zone */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Your File</h2>
        
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <CloudArrowUpIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-900 mb-2">
            {dragActive ? 'Drop your file here' : 'Drag and drop your file here'}
          </p>
          <p className="text-gray-500 mb-4">
            or{' '}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              browse to upload
            </button>
          </p>
          <p className="text-sm text-gray-400">
            Supports CSV and XLSX files up to 10MB
          </p>
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileInput}
            className="hidden"
          />
        </div>

        {file && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <strong>Selected file:</strong> {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </p>
          </div>
        )}
      </div>

      {/* Processing */}
      {isProcessing && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-gray-900">Processing your file...</span>
          </div>
        </div>
      )}

      {/* Validation Results */}
      {validationResults.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Validation Results</h2>
          
          <div className="space-y-3">
            {validationResults.map((error, index) => (
              <div
                key={index}
                className={`flex items-start space-x-3 p-3 rounded-lg ${
                  error.severity === 'error' 
                    ? 'bg-red-50 border border-red-200' 
                    : 'bg-yellow-50 border border-yellow-200'
                }`}
              >
                {error.severity === 'error' ? (
                  <XCircleIcon className="w-5 h-5 text-red-500 mt-0.5" />
                ) : (
                  <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className={`font-medium ${
                    error.severity === 'error' ? 'text-red-800' : 'text-yellow-800'
                  }`}>
                    Row {error.row}: Product ID {error.productId}
                  </p>
                  <p className={`text-sm ${
                    error.severity === 'error' ? 'text-red-600' : 'text-yellow-600'
                  }`}>
                    {error.error}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Valid Items Summary */}
      {validItems.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Valid Items Ready for Cart</h2>
            <div className="flex items-center space-x-2 text-green-600">
              <CheckCircleIcon className="w-5 h-5" />
              <span className="font-medium">{validItems.length} items validated</span>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {validItems.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                <div>
                  <p className="font-medium text-gray-900">Product ID: {item.productId}</p>
                  <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                  {item.notes && (
                    <p className="text-sm text-gray-500">Notes: {item.notes}</p>
                  )}
                </div>
                <CheckCircleIcon className="w-5 h-5 text-green-500" />
              </div>
            ))}
          </div>

          <button
            onClick={addValidItemsToCart}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Add {validItems.length} Items to Cart
          </button>
        </div>
      )}
    </div>
  )
}