'use client'

import { useState, useEffect } from 'react'
import { PhotoIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline'
import Image from 'next/image'

export default function CompanySettings() {
  const [companyName, setCompanyName] = useState('')
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [primaryColor, setPrimaryColor] = useState('#3B82F6')
  const [secondaryColor, setSecondaryColor] = useState('#1F2937')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  // Fetch current settings
  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/company-settings')
      const result = await response.json()

      if (result.success && result.data) {
        setCompanyName(result.data.company_name || '')
        setLogoUrl(result.data.logo_url || null)
        setPrimaryColor(result.data.primary_color || '#3B82F6')
        setSecondaryColor(result.data.secondary_color || '#1F2937')
      }
    } catch (error) {
      console.error('Error fetching company settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setMessage({ type: 'error', text: 'Please select an image file' })
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Image size must be less than 5MB' })
        return
      }

      setLogoFile(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
      setMessage(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)
    setMessage(null)

    try {
      const formData = new FormData()
      formData.append('companyName', companyName)
      formData.append('primaryColor', primaryColor)
      formData.append('secondaryColor', secondaryColor)
      if (logoFile) {
        formData.append('logo', logoFile)
      }

      const response = await fetch('/api/admin/company-settings', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (result.success) {
        setMessage({ type: 'success', text: 'Company settings updated successfully!' })
        setLogoUrl(result.data.logo_url)
        setLogoFile(null)
        setLogoPreview(null)
        
        // Refresh the page after 1 second to show updated logo
        setTimeout(() => {
          window.location.reload()
        }, 1000)
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to update settings' })
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'An error occurred' })
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white shadow-sm rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Company Settings</h2>
          <p className="mt-1 text-sm text-gray-600">
            Manage your company branding and logo that appears on the login page
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {message && (
            <div
              className={`p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Company Name */}
          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-2">
              Company Name (Optional)
            </label>
            <input
              type="text"
              id="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter company name"
            />
          </div>

          {/* Color Settings */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Primary Color (Blue/Green) */}
              <div>
                <label htmlFor="primaryColor" className="block text-sm font-medium text-gray-700 mb-2">
                  Primary Color (Blue/Green elements)
                </label>
                <p className="text-xs text-gray-600 mb-2">
                  Controls buttons, links, and accent colors throughout the application
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    id="primaryColor"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-12 w-20 border border-gray-300 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => {
                      const value = e.target.value
                      if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                        setPrimaryColor(value)
                      }
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    placeholder="#3B82F6"
                    maxLength={7}
                  />
                </div>
              </div>

              {/* Secondary Color (Black/Gray) */}
              <div>
                <label htmlFor="secondaryColor" className="block text-sm font-medium text-gray-700 mb-2">
                  Secondary Color (Black/Gray elements)
                </label>
                <p className="text-xs text-gray-600 mb-2">
                  Controls text, borders, and secondary UI elements
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    id="secondaryColor"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="h-12 w-20 border border-gray-300 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={secondaryColor}
                    onChange={(e) => {
                      const value = e.target.value
                      if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                        setSecondaryColor(value)
                      }
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    placeholder="#1F2937"
                    maxLength={7}
                  />
                </div>
              </div>
            </div>

            {/* Color Preview */}
            <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
              <p className="text-sm font-medium text-gray-700 mb-3">Preview:</p>
              <div className="space-y-3 bg-white p-4 rounded">
                <div className="flex items-center gap-3">
                  <button 
                    style={{ backgroundColor: primaryColor }}
                    className="px-4 py-2 text-white rounded-lg text-sm font-medium"
                  >
                    Primary Button
                  </button>
                  <span style={{ color: primaryColor }} className="text-sm font-medium">
                    Primary Link
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div 
                    style={{ 
                      backgroundColor: secondaryColor,
                      color: 'white'
                    }}
                    className="px-4 py-2 rounded-lg text-sm"
                  >
                    Secondary Background
                  </div>
                  <span style={{ color: secondaryColor }} className="text-sm font-semibold">
                    Secondary Text
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Company Logo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Logo
            </label>
            <p className="text-sm text-gray-600 mb-4">
              Upload your company logo (PNG, JPG, SVG - max 5MB). This will appear on the login page.
            </p>

            {/* Current/Preview Logo */}
            {(logoPreview || logoUrl) && (
              <div className="mb-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  {logoPreview ? 'Preview:' : 'Current Logo:'}
                </p>
                <div className="flex justify-center p-4 bg-white rounded-lg">
                  <div className="relative w-32 h-32">
                    <Image
                      src={logoPreview || logoUrl || ''}
                      alt="Company Logo"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Upload Button */}
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <PhotoIcon className="w-10 h-10 mb-3 text-gray-400" />
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG, SVG up to 5MB</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleLogoChange}
                />
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={() => {
                setLogoFile(null)
                setLogoPreview(null)
                setMessage(null)
              }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className={`flex items-center gap-2 px-6 py-2 text-sm font-medium text-white rounded-lg ${
                uploading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : (
                <>
                  <CloudArrowUpIcon className="w-5 h-5" />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
