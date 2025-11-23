'use client'

import { useState, useEffect } from 'react'
import { 
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  EnvelopeIcon,
  PhoneIcon,
  ChartBarIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline'
import { formatCurrency } from '@/lib/currency'
import { Distributor, CustomerGroup } from '@/types/pricing'
import { customerGroups as mockCustomerGroups, mockOrders } from '@/lib/mockData'

const customerGroups = mockCustomerGroups || [];

interface AccountsManagementProps {
  distributors: Distributor[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onCreateDistributor?: () => void;
  onEditDistributor?: (distributor: Distributor) => void;
  onDeleteDistributor?: (distributorId: string) => void;
}

export function AccountsManagement({ 
  distributors = [],
  isLoading,
  error,
  onRefresh,
  onCreateDistributor, 
  onEditDistributor, 
  onDeleteDistributor 
}: AccountsManagementProps) {
  const [activeTab, setActiveTab] = useState<'distributors' | 'groups' | 'permissions'>('distributors')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGroup, setSelectedGroup] = useState<string>('all')
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor | null>(null)
  const [showReportingModal, setShowReportingModal] = useState(false)
  const [reportingDistributor, setReportingDistributor] = useState<Distributor | null>(null)
  const [reportData, setReportData] = useState<any>(null)
  const [loadingReport, setLoadingReport] = useState(false)

  // Helper function to get customer group name from ID
  const getCustomerGroupName = (customerGroupId: string) => {
    const group = customerGroups.find(g => g.id === customerGroupId)
    return group?.name || 'Unknown'
  }

  // Helper function to get a color class for a customer group
  const getCustomerGroupColorClass = (customerGroupId: string) => {
    const group = customerGroups.find(g => g.id === customerGroupId)
    if (!group) return 'bg-gray-100 text-gray-800';

    switch (group.name) {
      case 'Platinum':
        return 'bg-purple-100 text-purple-800';
      case 'Gold':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  const fetchDistributorReport = async (distributor: Distributor) => {
    setReportingDistributor(distributor)
    setShowReportingModal(true)
    setLoadingReport(true)
    
    try {
      const response = await fetch(`/api/admin/distributor-report?distributorId=${distributor.id}`)
      const data = await response.json()
      
      if (data.success) {
        setReportData(data.data)
      } else {
        alert('Failed to load report: ' + data.error)
      }
    } catch (error) {
      console.error('Error fetching report:', error)
      alert('Failed to load distributor report')
    } finally {
      setLoadingReport(false)
    }
  }

  const downloadReport = () => {
    if (!reportData || !reportingDistributor) return
    
    const csvContent = [
      ['Distributor Report'],
      ['Name', reportingDistributor.name],
      ['Company', reportingDistributor.company],
      ['Email', reportingDistributor.email],
      [''],
      ['Summary'],
      ['Total Orders', reportData.totalOrders],
      ['Total Revenue', `$${reportData.totalRevenue.toFixed(2)}`],
      ['Average Order Value', `$${reportData.avgOrderValue.toFixed(2)}`],
      [''],
      ['Recent Orders'],
      ['Order ID', 'Date', 'Status', 'Total'],
      ...reportData.recentOrders.map((order: any) => [
        order.id,
        new Date(order.createdAt).toLocaleDateString(),
        order.status,
        `$${order.total.toFixed(2)}`
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `distributor-report-${reportingDistributor.id}-${Date.now()}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const filteredDistributors = distributors.filter(distributor => {
    const matchesSearch = distributor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (distributor.email && distributor.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         distributor.company.toLowerCase().includes(searchQuery.toLowerCase())
    
    const customerGroup = customerGroups.find(g => g.id === distributor.customerGroupId)
    const matchesGroup = selectedGroup === 'all' || (customerGroup && customerGroup.name === selectedGroup)
    return matchesSearch && matchesGroup
  })

  const tabs = [
    { id: 'distributors', name: 'Distributors', count: distributors.length },
    { id: 'groups', name: 'Customer Groups', count: customerGroups.length },
    { id: 'permissions', name: 'Permissions', count: 0 }
  ]

  const renderDistributorsTab = () => (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Distributor Management</h3>
          <p className="text-sm text-gray-600">Search, view, and edit distributor details</p>
        </div>
        <button 
          onClick={onCreateDistributor}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
        >
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Distributor
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>
        <div className="sm:w-48">
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            <option value="all">All Groups</option>
            {customerGroups.map(group => (
              <option key={group.id} value={group.name}>{group.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Distributors Table */}
      {isLoading ? (
        <div className="text-center py-8">Loading distributors...</div>
      ) : error ? (
        <div className="text-center py-8 text-red-600">
          <p>{error}</p>
          <button onClick={onRefresh} className="mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Try Again
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Distributor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer Group
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    YTD Revenue
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredDistributors.map((distributor) => {
                  const revenue = mockOrders
                    .filter(order => order.distributorId === distributor.id)
                    .reduce((sum, order) => sum + order.total, 0)
                
                  return (
                    <tr key={distributor.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                              <UserGroupIcon className="h-5 w-5 text-green-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{distributor.name}</div>
                            <div className="text-sm text-gray-500 flex items-center">
                              <BuildingOfficeIcon className="h-3 w-3 mr-1" />
                              {distributor.company}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 flex items-center">
                          <EnvelopeIcon className="h-3 w-3 mr-1 text-gray-400" />
                          {distributor.email}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <PhoneIcon className="h-3 w-3 mr-1 text-gray-400" />
                          {distributor.phone || 'Not provided'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getCustomerGroupColorClass(distributor.customerGroupId)}`}>
                          {getCustomerGroupName(distributor.customerGroupId)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          distributor.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {distributor.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(revenue)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => fetchDistributorReport(distributor)}
                            className="text-blue-600 hover:text-blue-900"
                            title="View Report"
                          >
                            <ChartBarIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setSelectedDistributor(distributor)}
                            className="text-green-600 hover:text-blue-900"
                            title="View Details"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onEditDistributor?.(distributor)}
                            className="text-green-600 hover:text-green-900"
                            title="Edit"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteDistributor?.(distributor.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )

  const renderGroupsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Customer Groups & Pricing Tiers</h3>
          <p className="text-sm text-gray-600">Manage pricing tiers and group assignments</p>
        </div>
        <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">
          <PlusIcon className="w-4 h-4 mr-2" />
          Add Group
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {customerGroups.map((group) => {
          const groupDistributors = distributors.filter(d => d.customerGroupId === group.id)
          
          return (
            <div key={group.id} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-medium text-gray-900">{group.name}</h4>
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                  group.name === 'Platinum' ? 'bg-purple-100 text-purple-800' :
                  group.name === 'Gold' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  Volume Tier
                </span>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Members:</span>
                  <span className="font-medium">{groupDistributors.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">MOQ Requirement:</span>
                  <span className="font-medium">{formatCurrency(50000)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Volume Discount:</span>
                  <span className="font-medium">Available</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <button className="flex-1 text-xs px-3 py-1 border border-gray-300 rounded text-gray-700 hover:bg-gray-50">
                    Edit
                  </button>
                  <button className="flex-1 text-xs px-3 py-1 border border-red-300 rounded text-red-700 hover:bg-red-50">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  const renderPermissionsTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">User Permissions</h3>
        <p className="text-sm text-gray-600">Control access levels and permissions for admin users</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Permission Roles</h4>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <h5 className="font-medium text-gray-900">Super Admin</h5>
              <p className="text-sm text-gray-600">Full access to all features and settings</p>
            </div>
            <span className="text-sm text-gray-500">2 users</span>
          </div>
          
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <h5 className="font-medium text-gray-900">Admin</h5>
              <p className="text-sm text-gray-600">Access to most features, limited system settings</p>
            </div>
            <span className="text-sm text-gray-500">5 users</span>
          </div>
          
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <h5 className="font-medium text-gray-900">Manager</h5>
              <p className="text-sm text-gray-600">Order and distributor management only</p>
            </div>
            <span className="text-sm text-gray-500">3 users</span>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.name}
              {tab.count > 0 && (
                <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'distributors' && renderDistributorsTab()}
      {activeTab === 'groups' && renderGroupsTab()}
      {activeTab === 'permissions' && renderPermissionsTab()}

      {/* Distributor Details Modal */}
      {selectedDistributor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Distributor Details</h3>
                <button
                  onClick={() => setSelectedDistributor(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Contact Information</h4>
                  <div className="space-y-2">
                    <p className="text-lg text-gray-900">{selectedDistributor.name}</p>
                    <p className="text-gray-600">{selectedDistributor.email}</p>
                    <p className="text-gray-600">{selectedDistributor.phone || 'Phone not provided'}</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Business Information</h4>
                  <div className="space-y-2">
                    <p className="text-lg text-gray-900">{selectedDistributor.company}</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getCustomerGroupColorClass(selectedDistributor.customerGroupId)}`}>
                      {getCustomerGroupName(selectedDistributor.customerGroupId)} Tier
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex space-x-4">
                  <button 
                    onClick={() => onEditDistributor?.(selectedDistributor)}
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Edit Distributor
                  </button>
                  <button 
                    onClick={() => setSelectedDistributor(null)}
                    className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reporting Modal */}
      {showReportingModal && reportingDistributor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Distributor Report</h3>
                  <p className="text-sm text-gray-600 mt-1">{reportingDistributor.name} - {reportingDistributor.company}</p>
                </div>
                <button
                  onClick={() => {
                    setShowReportingModal(false)
                    setReportingDistributor(null)
                    setReportData(null)
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {loadingReport ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                  <p className="mt-4 text-gray-600">Loading report data...</p>
                </div>
              ) : reportData ? (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-blue-600 font-medium">Total Orders</p>
                      <p className="text-2xl font-bold text-blue-900 mt-1">{reportData.totalOrders}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-green-600 font-medium">Total Revenue</p>
                      <p className="text-2xl font-bold text-green-900 mt-1">{formatCurrency(reportData.totalRevenue)}</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <p className="text-sm text-purple-600 font-medium">Avg Order Value</p>
                      <p className="text-2xl font-bold text-purple-900 mt-1">{formatCurrency(reportData.avgOrderValue)}</p>
                    </div>
                  </div>

                  {/* Recent Orders */}
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h4>
                    {reportData.recentOrders && reportData.recentOrders.length > 0 ? (
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {reportData.recentOrders.map((order: any) => (
                              <tr key={order.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-900">#{order.id}</td>
                                <td className="px-4 py-3 text-sm text-gray-600">
                                  {new Date(order.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-4 py-3">
                                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                    order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {order.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600">{order.itemCount || 0}</td>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                                  {formatCurrency(order.total)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">No orders found</p>
                    )}
                  </div>

                  {/* Top Products */}
                  {reportData.topProducts && reportData.topProducts.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">Top Products</h4>
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Quantity</th>
                              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Revenue</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {reportData.topProducts.map((product: any, idx: number) => (
                              <tr key={idx} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm text-gray-900">{product.productName}</td>
                                <td className="px-4 py-3 text-sm text-gray-600 text-right">{product.quantity}</td>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                                  {formatCurrency(product.revenue)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      onClick={downloadReport}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                      Download CSV
                    </button>
                    <button
                      onClick={() => {
                        setShowReportingModal(false)
                        setReportingDistributor(null)
                        setReportData(null)
                      }}
                      className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-600">No report data available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

