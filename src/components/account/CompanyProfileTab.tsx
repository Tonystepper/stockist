'use client'

import { useState } from 'react'
import { PencilIcon, BuildingOfficeIcon, GlobeAltIcon, PhoneIcon } from '@heroicons/react/24/outline'
import { getCompanyProfile, getCurrentDistributor, currentUser, hasPermission } from '@/lib/mockData'
import { CompanyProfile } from '@/types/pricing'

export function CompanyProfileTab() {
  const distributor = getCurrentDistributor(currentUser.id)
  const companyProfile = distributor ? getCompanyProfile(distributor.id) : null
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<CompanyProfile>>(companyProfile || {})

  const canEdit = hasPermission(currentUser.id, 'company.edit_profile')

  const handleSave = () => {
    // In a real app, this would call an API to update the profile
    console.log('Saving company profile:', formData)
    setIsEditing(false)
    alert('Company profile updated successfully!')
  }

  const handleCancel = () => {
    setFormData(companyProfile || {})
    setIsEditing(false)
  }

  if (!companyProfile) {
    return (
      <div className="text-center py-8">
        <BuildingOfficeIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Company Profile</h3>
        <p className="text-gray-500">Company profile information is not available.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Company Profile</h2>
        {canEdit && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            <PencilIcon className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {isEditing ? (
        /* Edit Form */
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Legal Name *</label>
                <input
                  type="text"
                  value={formData.legalName || ''}
                  onChange={(e) => setFormData({...formData, legalName: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trade Name</label>
                <input
                  type="text"
                  value={formData.tradeName || ''}
                  onChange={(e) => setFormData({...formData, tradeName: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID *</label>
                <input
                  type="text"
                  value={formData.taxId || ''}
                  onChange={(e) => setFormData({...formData, taxId: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                <input
                  type="url"
                  value={formData.website || ''}
                  onChange={(e) => setFormData({...formData, website: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                  placeholder="https://"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                <select
                  value={formData.industry || ''}
                  onChange={(e) => setFormData({...formData, industry: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                >
                  <option value="">Select Industry</option>
                  <option value="Technology">Technology</option>
                  <option value="Retail">Retail</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee Count</label>
                <select
                  value={formData.employeeCount || ''}
                  onChange={(e) => setFormData({...formData, employeeCount: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                >
                  <option value="">Select Range</option>
                  <option value="1-10">1-10</option>
                  <option value="11-50">11-50</option>
                  <option value="51-100">51-100</option>
                  <option value="101-500">101-500</option>
                  <option value="500+">500+</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                placeholder="Brief description of your company..."
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              type="submit"
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="border border-gray-300 text-gray-700 px-6 py-2 rounded hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        /* View Mode */
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500">Legal Name</p>
                <p className="font-medium text-gray-900">{companyProfile.legalName}</p>
              </div>
              {companyProfile.tradeName && (
                <div>
                  <p className="text-sm text-gray-500">Trade Name</p>
                  <p className="font-medium text-gray-900">{companyProfile.tradeName}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-500">Tax ID</p>
                <p className="font-medium text-gray-900">{companyProfile.taxId}</p>
              </div>
              {companyProfile.website && (
                <div>
                  <p className="text-sm text-gray-500">Website</p>
                  <a 
                    href={companyProfile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-green-600 hover:text-green-700 flex items-center space-x-1"
                  >
                    <GlobeAltIcon className="w-4 h-4" />
                    <span>{companyProfile.website}</span>
                  </a>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-500">Industry</p>
                <p className="font-medium text-gray-900">{companyProfile.industry}</p>
              </div>
              {companyProfile.employeeCount && (
                <div>
                  <p className="text-sm text-gray-500">Employee Count</p>
                  <p className="font-medium text-gray-900">{companyProfile.employeeCount}</p>
                </div>
              )}
              {companyProfile.yearEstablished && (
                <div>
                  <p className="text-sm text-gray-500">Year Established</p>
                  <p className="font-medium text-gray-900">{companyProfile.yearEstablished}</p>
                </div>
              )}
            </div>
            {companyProfile.description && (
              <div className="mt-4">
                <p className="text-sm text-gray-500">Description</p>
                <p className="font-medium text-gray-900">{companyProfile.description}</p>
              </div>
            )}
          </div>

          {/* Primary Contact */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Primary Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium text-gray-900">{companyProfile.primaryContact.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Title</p>
                <p className="font-medium text-gray-900">{companyProfile.primaryContact.title}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium text-gray-900">{companyProfile.primaryContact.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium text-gray-900 flex items-center space-x-1">
                  <PhoneIcon className="w-4 h-4" />
                  <span>{companyProfile.primaryContact.phone}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Business Hours */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Business Hours</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-500">Timezone</p>
                <p className="font-medium text-gray-900">{companyProfile.businessHours.timezone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Weekdays</p>
                <p className="font-medium text-gray-900">{companyProfile.businessHours.weekdays}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Weekends</p>
                <p className="font-medium text-gray-900">{companyProfile.businessHours.weekends || 'Closed'}</p>
              </div>
            </div>
          </div>

          {/* Addresses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mailing Address */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Mailing Address</h3>
              <div className="text-gray-900">
                <p className="font-medium">{companyProfile.mailingAddress.name}</p>
                <p>{companyProfile.mailingAddress.address1}</p>
                {companyProfile.mailingAddress.address2 && (
                  <p>{companyProfile.mailingAddress.address2}</p>
                )}
                <p>
                  {companyProfile.mailingAddress.city}, {companyProfile.mailingAddress.state} {companyProfile.mailingAddress.postalCode}
                </p>
                <p>{companyProfile.mailingAddress.country}</p>
                {companyProfile.mailingAddress.phone && (
                  <p className="mt-2 flex items-center space-x-1">
                    <PhoneIcon className="w-4 h-4" />
                    <span>{companyProfile.mailingAddress.phone}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Billing Address */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Billing Address</h3>
              <div className="text-gray-900">
                <p className="font-medium">{companyProfile.billingAddress.name}</p>
                <p>{companyProfile.billingAddress.address1}</p>
                {companyProfile.billingAddress.address2 && (
                  <p>{companyProfile.billingAddress.address2}</p>
                )}
                <p>
                  {companyProfile.billingAddress.city}, {companyProfile.billingAddress.state} {companyProfile.billingAddress.postalCode}
                </p>
                <p>{companyProfile.billingAddress.country}</p>
                {companyProfile.billingAddress.phone && (
                  <p className="mt-2 flex items-center space-x-1">
                    <PhoneIcon className="w-4 h-4" />
                    <span>{companyProfile.billingAddress.phone}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

