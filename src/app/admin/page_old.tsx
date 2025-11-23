'use client'

import { useState } from 'react'
import { customerGroups, distributors, systemSettings } from '@/lib/mockData'
import { CustomerGroup, Distributor } from '@/types/pricing'
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  CogIcon,
  ViewColumnsIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import { CatalogManagement } from '@/components/admin/CatalogManagement'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'groups' | 'distributors' | 'pricing' | 'catalog' | 'moq'>('groups')

  const tabs = [
    { id: 'groups', name: 'Customer Groups', icon: UserGroupIcon, count: customerGroups.length },
    { id: 'distributors', name: 'Distributors', icon: ChartBarIcon, count: distributors.length },
    { id: 'pricing', name: 'Product Pricing', icon: CurrencyDollarIcon, count: 1247 },
    { id: 'catalog', name: 'Catalog Management', icon: ViewColumnsIcon, count: 6 },
    { id: 'moq', name: 'MOQ Settings', icon: ExclamationTriangleIcon, count: 2 },
  ]

  const stats = [
    { name: 'Total Distributors', value: distributors.length, change: '+3', changeType: 'increase' },
    { name: 'Customer Groups', value: customerGroups.length, change: '0', changeType: 'neutral' },
    { name: 'Products with Pricing', value: '1,247', change: '+12', changeType: 'increase' },
    { name: 'Active Distributors', value: distributors.filter(d => d.isActive).length, change: '+2', changeType: 'increase' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Manage customer groups, distributors, and pricing</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                <div className="flex items-center mt-2">
                  <span className={`text-sm font-medium ${
                    stat.changeType === 'increase' ? 'text-green-600' : 
                    stat.changeType === 'decrease' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {stat.change}
                  </span>
                  <span className="text-sm text-gray-500 ml-1">this month</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.name}</span>
                <span className="bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'groups' && <CustomerGroupsTab />}
          {activeTab === 'distributors' && <DistributorsTab />}
          {activeTab === 'pricing' && <PricingTab />}
          {activeTab === 'catalog' && <CatalogManagement />}
          {activeTab === 'moq' && <MOQTab />}
        </div>
      </div>
    </div>
  )
}

function CustomerGroupsTab() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Customer Groups</h3>
        <button className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
          <PlusIcon className="h-4 w-4 mr-2" />
          Add Group
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {customerGroups.map((group) => (
          <div key={group.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${group.color}`}>
                {group.name}
              </span>
              <div className="flex items-center space-x-1">
                <button className="p-1 text-gray-400 hover:text-gray-600">
                  <PencilIcon className="h-4 w-4" />
                </button>
                <button className="p-1 text-gray-400 hover:text-red-600">
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-3">{group.description}</p>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Priority: {group.priority}</span>
              <span className="text-gray-500">
                {distributors.filter(d => d.customerGroupId === group.id).length} distributors
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DistributorsTab() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Distributors</h3>
        <div className="flex items-center space-x-3">
          <button className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50">
            Bulk Edit
          </button>
          <button className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Distributor
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Distributor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer Group
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Last Login
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {distributors.map((distributor) => {
              const group = customerGroups.find(g => g.id === distributor.customerGroupId)
              return (
                <tr key={distributor.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{distributor.name}</div>
                      <div className="text-sm text-gray-500">{distributor.email}</div>
                      <div className="text-xs text-gray-400">{distributor.company}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {group && (
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${group.color}`}>
                        {group.name}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      distributor.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {distributor.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {distributor.lastLogin ? new Date(distributor.lastLogin).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button className="text-primary-600 hover:text-primary-900">Edit</button>
                      <button className="text-red-600 hover:text-red-900">Delete</button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function PricingTab() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Product Pricing</h3>
        <button className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
          <PlusIcon className="h-4 w-4 mr-2" />
          Set Pricing
        </button>
      </div>

      <div className="bg-gray-50 rounded-lg p-6 text-center">
        <CurrencyDollarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h4 className="text-lg font-medium text-gray-900 mb-2">Pricing Management</h4>
        <p className="text-gray-600 mb-4">
          Set and manage tiered pricing for products across different customer groups.
        </p>
        <button className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
          Configure Pricing Rules
        </button>
      </div>
    </div>
  )
}

function MOQTab() {
  const [cartMinimum, setCartMinimum] = useState(systemSettings.cartWideMinimumOrderValue)
  const [editing, setEditing] = useState(false)

  const handleSave = () => {
    // In a real app, this would update the system settings
    systemSettings.cartWideMinimumOrderValue = cartMinimum
    setEditing(false)
        alert(`Cart-wide MOQ updated to KES ${cartMinimum.toFixed(2)}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">MOQ (Minimum Order Quantity) Settings</h3>
      </div>

      {/* Cart-Wide MOQ Settings */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h4 className="text-lg font-medium text-gray-900">Cart-Wide Minimum Order Value</h4>
          <p className="text-sm text-gray-600 mt-1">
            Set the minimum total order value required for checkout across all products.
          </p>
        </div>
        
        <div className="p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Order Value (KES)
              </label>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold text-gray-900">KES</span>
                <input
                  type="number"
                  value={cartMinimum}
                  onChange={(e) => setCartMinimum(parseFloat(e.target.value) || 0)}
                  disabled={!editing}
                  className={`text-2xl font-bold border rounded-lg px-3 py-2 ${
                    editing 
                      ? 'border-blue-300 focus:border-blue-500 focus:outline-none' 
                      : 'border-transparent bg-transparent text-gray-900'
                  }`}
                  step="0.01"
                  min="0"
                />
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Customers must have at least this amount in their cart to proceed to checkout.
              </p>
            </div>
            
            <div className="flex flex-col space-y-2">
              {editing ? (
                <>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => {
                      setEditing(false)
                      setCartMinimum(systemSettings.cartWideMinimumOrderValue)
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                >
                  Edit Value
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Product-Level MOQ Information */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h4 className="text-lg font-medium text-gray-900">Product-Level MOQ Settings</h4>
          <p className="text-sm text-gray-600 mt-1">
            Individual product minimum order quantities are managed in the catalog section.
          </p>
        </div>
        
        <div className="p-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <ExclamationTriangleIcon className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <h5 className="text-blue-800 font-medium mb-2">How MOQ Works</h5>
                <ul className="text-blue-700 text-sm space-y-1">
                  <li>• <strong>Product-Level MOQ:</strong> Each product has its own minimum order quantity</li>
                  <li>• <strong>Cart-Level MOQ:</strong> Total cart value must meet the minimum order value</li>
                  <li>• <strong>Validation:</strong> Both requirements must be met before checkout</li>
                  <li>• <strong>Error Display:</strong> Clear messages guide users to meet requirements</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-3">
              To modify individual product MOQ values, use the Catalog Management section.
            </p>
            <div className="flex items-center space-x-2 text-sm text-blue-600">
              <ViewColumnsIcon className="h-4 w-4" />
              <span>Switch to "Catalog Management" tab to edit product MOQ values</span>
            </div>
          </div>
        </div>
      </div>

      {/* Current Settings Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Current MOQ Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
            <div className="text-2xl font-bold text-blue-600">KES {systemSettings.cartWideMinimumOrderValue.toFixed(2)}</div>
            <div className="text-sm text-gray-600">Cart Minimum</div>
          </div>
          <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
            <div className="text-2xl font-bold text-green-600">5</div>
            <div className="text-sm text-gray-600">Products with MOQ</div>
          </div>
          <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
            <div className="text-2xl font-bold text-purple-600">2-12</div>
            <div className="text-sm text-gray-600">MOQ Range (units)</div>
          </div>
        </div>
      </div>
    </div>
  )
}