'use client'

import { useState } from 'react'
import { 
  PlusIcon, 
  MapPinIcon, 
  PencilIcon, 
  TrashIcon,
  CheckCircleIcon,
  TruckIcon
} from '@heroicons/react/24/outline'
import { getShippingAddresses, hasPermission, currentUser } from '@/lib/mockData'
import { Address } from '@/types/pricing'

export function ShippingAddressesTab() {
  const [addresses, setAddresses] = useState(() => getShippingAddresses(currentUser.id))
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<Partial<Address>>({
    type: 'shipping',
    isDefault: false
  })

  const canManage = hasPermission(currentUser.id, 'company.manage_addresses')

  const handleSave = () => {
    if (editingId) {
      // Update existing address
      setAddresses(prev => prev.map(addr => 
        addr.id === editingId ? { ...addr, ...formData } as Address : addr
      ))
    } else {
      // Add new address
      const newAddress: Address = {
        id: `addr-${Date.now()}`,
        type: 'shipping',
        name: formData.name || '',
        company: formData.company,
        address1: formData.address1 || '',
        address2: formData.address2,
        city: formData.city || '',
        state: formData.state || '',
        postalCode: formData.postalCode || '',
        country: formData.country || 'USA',
        phone: formData.phone,
        isDefault: formData.isDefault || false,
        instructions: formData.instructions
      }

      // If this is set as default, unset other defaults
      if (newAddress.isDefault) {
        setAddresses(prev => prev.map(addr => ({ ...addr, isDefault: false })))
      }

      setAddresses(prev => [...prev, newAddress])
    }

    // Reset form
    setFormData({ type: 'shipping', isDefault: false })
    setIsAdding(false)
    setEditingId(null)
  }

  const handleEdit = (address: Address) => {
    setFormData(address)
    setEditingId(address.id)
    setIsAdding(true)
  }

  const handleDelete = (addressId: string) => {
    if (confirm('Are you sure you want to delete this address?')) {
      setAddresses(prev => prev.filter(addr => addr.id !== addressId))
    }
  }

  const setAsDefault = (addressId: string) => {
    setAddresses(prev => prev.map(addr => ({
      ...addr,
      isDefault: addr.id === addressId
    })))
  }

  const handleCancel = () => {
    setFormData({ type: 'shipping', isDefault: false })
    setIsAdding(false)
    setEditingId(null)
  }

  if (!canManage) {
    return (
      <div className="text-center py-8">
        <MapPinIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
        <p className="text-gray-500">
          You don't have permission to manage shipping addresses. Contact your administrator for access.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Shipping Addresses</h2>
          <p className="text-sm text-gray-600">Manage delivery locations for your orders</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Add Address</span>
        </button>
      </div>

      {/* Add/Edit Address Form */}
      {isAdding && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {editingId ? 'Edit Address' : 'Add New Address'}
          </h3>
          
          <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address Name *
                </label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g., Main Office, Warehouse A"
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company/Department
                </label>
                <input
                  type="text"
                  value={formData.company || ''}
                  onChange={(e) => setFormData({...formData, company: e.target.value})}
                  placeholder="Company name or department"
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Street Address *
              </label>
              <input
                type="text"
                value={formData.address1 || ''}
                onChange={(e) => setFormData({...formData, address1: e.target.value})}
                placeholder="Street address"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address Line 2
              </label>
              <input
                type="text"
                value={formData.address2 || ''}
                onChange={(e) => setFormData({...formData, address2: e.target.value})}
                placeholder="Apartment, suite, etc."
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  value={formData.city || ''}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State *
                </label>
                <input
                  type="text"
                  value={formData.state || ''}
                  onChange={(e) => setFormData({...formData, state: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ZIP Code *
                </label>
                <input
                  type="text"
                  value={formData.postalCode || ''}
                  onChange={(e) => setFormData({...formData, postalCode: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="+1 (555) 123-4567"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Instructions
              </label>
              <textarea
                value={formData.instructions || ''}
                onChange={(e) => setFormData({...formData, instructions: e.target.value})}
                rows={3}
                placeholder="Special delivery instructions..."
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault || false}
                onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
                className="rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <label htmlFor="isDefault" className="ml-2 text-sm text-gray-700">
                Set as default shipping address
              </label>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
              >
                {editingId ? 'Update Address' : 'Add Address'}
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
        </div>
      )}

      {/* Addresses List */}
      <div className="space-y-4">
        {addresses.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
            <MapPinIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No shipping addresses</h3>
            <p className="text-gray-500 mb-4">
              Add your first shipping address to streamline order delivery.
            </p>
            <button
              onClick={() => setIsAdding(true)}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Add First Address
            </button>
          </div>
        ) : (
          addresses.map((address) => (
            <div
              key={address.id}
              className={`bg-white border rounded-lg p-6 ${
                address.isDefault ? 'border-green-500 bg-green-50' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-medium text-gray-900">{address.name}</h3>
                    {address.isDefault && (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full flex items-center space-x-1">
                        <CheckCircleIcon className="w-3 h-3" />
                        <span>Default</span>
                      </span>
                    )}
                  </div>
                  
                  <div className="text-gray-700 space-y-1">
                    {address.company && (
                      <p className="font-medium">{address.company}</p>
                    )}
                    <p>{address.address1}</p>
                    {address.address2 && <p>{address.address2}</p>}
                    <p>{address.city}, {address.state} {address.postalCode}</p>
                    <p>{address.country}</p>
                    {address.phone && (
                      <p className="flex items-center space-x-1 text-sm">
                        <span>📞</span>
                        <span>{address.phone}</span>
                      </p>
                    )}
                  </div>

                  {address.instructions && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">
                        <TruckIcon className="w-4 h-4 inline mr-1" />
                        <strong>Delivery Instructions:</strong> {address.instructions}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  {!address.isDefault && (
                    <button
                      onClick={() => setAsDefault(address.id)}
                      className="text-green-600 hover:text-green-700 text-sm font-medium"
                    >
                      Set as Default
                    </button>
                  )}
                  <button
                    onClick={() => handleEdit(address)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                    title="Edit address"
                  >
                    <PencilIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(address.id)}
                    className="p-2 text-gray-400 hover:text-red-600"
                    title="Delete address"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {addresses.length > 0 && (
        <div className="bg-green-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <TruckIcon className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900">Delivery Information</h3>
              <p className="text-sm text-green-700 mt-1">
                Your default address will be automatically selected during checkout. 
                You can change the delivery address for each order if needed.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

