'use client'

import { useState } from 'react'
import { 
  BuildingOfficeIcon,
  UsersIcon,
  MapPinIcon,
  KeyIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline'
import { CompanyProfileTab } from '@/components/account/CompanyProfileTab'
import { UserManagementTab } from '@/components/account/UserManagementTab'
import { ShippingAddressesTab } from '@/components/account/ShippingAddressesTab'
import { SecurityTab } from '@/components/account/SecurityTab'
import { currentUser, getUserRole, hasPermission } from '@/lib/mockData'

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState('profile')

  // Check user permissions
  const canManageCompany = hasPermission(currentUser.id, 'company.edit_profile')
  const canManageUsers = hasPermission(currentUser.id, 'users.manage') || hasPermission(currentUser.id, 'users.invite')
  const canManageAddresses = hasPermission(currentUser.id, 'company.manage_addresses')

  const tabs = [
    {
      id: 'profile',
      name: 'Company Profile',
      icon: BuildingOfficeIcon,
      component: CompanyProfileTab,
      enabled: true
    },
    {
      id: 'users',
      name: 'User Management',
      icon: UsersIcon,
      component: UserManagementTab,
      enabled: canManageUsers
    },
    {
      id: 'addresses',
      name: 'Shipping Addresses',
      icon: MapPinIcon,
      component: ShippingAddressesTab,
      enabled: canManageAddresses
    },
    {
      id: 'security',
      name: 'Security',
      icon: KeyIcon,
      component: SecurityTab,
      enabled: true
    }
  ]

  const enabledTabs = tabs.filter(tab => tab.enabled)

  // If user doesn't have permission for current tab, switch to first available
  if (!enabledTabs.find(tab => tab.id === activeTab)) {
    setActiveTab(enabledTabs[0]?.id || 'profile')
  }

  const ActiveComponent = enabledTabs.find(tab => tab.id === activeTab)?.component || CompanyProfileTab

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ShieldCheckIcon className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
            <p className="text-gray-600">Manage your company profile, users, and security settings</p>
          </div>
        </div>

        {/* User Info */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-900">{currentUser.name}</p>
              <p className="text-sm text-gray-600">{currentUser.email}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Role</p>
              <p className="font-medium text-gray-900">
                {getUserRole(currentUser.distributorId || 'admin')?.name || 'Admin'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {enabledTabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className={`-ml-0.5 mr-2 h-5 w-5 ${
                    activeTab === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                  }`} />
                  {tab.name}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          <ActiveComponent />
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <ShieldCheckIcon className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="text-sm font-medium text-blue-900">Security Notice</h3>
            <p className="text-sm text-blue-700 mt-1">
              Your account information is protected with enterprise-grade security. 
              Only authorized personnel can access and modify company data.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}