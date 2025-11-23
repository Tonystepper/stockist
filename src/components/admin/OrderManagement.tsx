'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  ShoppingBagIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
  XCircleIcon,
  ArrowPathIcon,
  XMarkIcon,
  TruckIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  CreditCardIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import { Order } from '@/types'
import { formatCurrency } from '@/lib/currency'

// Mock data for distributors - replace with real data source
const distributors = [
    { id: 'dist-1', company: 'Kamau Wholesalers' },
    { id: 'dist-2', company: 'Njoro Supplies' },
]

const getDistributorName = (id: string) => distributors.find(d => d.id === id)?.company || 'Unknown';

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [sortConfig, setSortConfig] = useState<{ key: keyof Order | 'distributor'; direction: 'asc' | 'desc' }>({ key: 'createdAt', direction: 'desc' })
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [processingOrder, setProcessingOrder] = useState(false)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [distributorDetails, setDistributorDetails] = useState<any>(null)
  const [loadingDistributor, setLoadingDistributor] = useState(false)

  const fetchDistributorDetails = async (userId: string | null) => {
    try {
      setLoadingDistributor(true)
      
      // Handle null or invalid user IDs
      if (!userId || userId === 'unknown' || userId === 'null') {
        setDistributorDetails({
          id: 'unknown',
          email: 'unknown@example.com',
          firstName: 'Unknown',
          lastName: 'User',
          fullName: 'Unknown User',
          phone: 'N/A',
          isActive: false,
          emailVerified: false,
          createdAt: new Date().toISOString(),
          lastLogin: null,
          companies: [{
            id: 'unknown',
            name: 'Unknown Company',
            legalName: 'Unknown Company',
            companyType: 'N/A',
            industry: 'N/A',
            website: 'N/A',
            description: 'N/A',
            approvalStatus: 'pending',
            isActive: false,
            userRole: 'N/A'
          }]
        })
        return
      }

      const response = await fetch(`/api/admin/users/${userId}`)
      const result = await response.json()
      
      if (response.ok && result.success) {
        setDistributorDetails(result.user)
      } else {
        console.error('Failed to fetch distributor details:', result.error)
        setDistributorDetails(null)
      }
    } catch (error) {
      console.error('Error fetching distributor details:', error)
      setDistributorDetails(null)
    } finally {
      setLoadingDistributor(false)
    }
  }

  const handleViewOrder = async (order: Order) => {
    setSelectedOrder(order)
    await fetchDistributorDetails(order.distributorId)
  }

  const updateOrderStatus = async (orderId: string, newStatus: Order['status'], trackingNum?: string) => {
    try {
      setProcessingOrder(true)
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
          trackingNumber: trackingNum || undefined
        })
      })

      if (!response.ok) {
        throw new Error('Failed to update order status')
      }

      // Update local state
      setOrders(orders.map(order => 
        order.id === orderId 
          ? { ...order, status: newStatus, trackingNumber: trackingNum || order.trackingNumber }
          : order
      ))

      // Update selected order if it's the one being updated
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({
          ...selectedOrder,
          status: newStatus,
          trackingNumber: trackingNum || selectedOrder.trackingNumber
        })
      }

      setTrackingNumber('')
    } catch (error) {
      console.error('Error updating order status:', error)
      alert('Failed to update order status. Please try again.')
    } finally {
      setProcessingOrder(false)
    }
  }

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/orders')
      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch orders')
      }
      setOrders(result.data || [])
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const sortedAndFilteredOrders = useMemo(() => {
    let filtered = orders.filter(order => {
      const matchesStatus = filterStatus === 'All' || order.status === filterStatus
      const matchesSearch =
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        getDistributorName(order.distributorId).toLowerCase().includes(searchQuery.toLowerCase())
      return matchesStatus && matchesSearch
    })

    return [...filtered].sort((a, b) => {
      let aValue, bValue;

      if (sortConfig.key === 'distributor') {
        aValue = getDistributorName(a.distributorId);
        bValue = getDistributorName(b.distributorId);
      } else {
        aValue = a[sortConfig.key];
        bValue = b[sortConfig.key];
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [orders, searchQuery, filterStatus, sortConfig])

  const handleSort = (key: keyof Order | 'distributor') => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const renderSortArrow = (key: keyof Order | 'distributor') => {
    if (sortConfig.key !== key) return null
    return sortConfig.direction === 'asc' ? <ArrowUpIcon className="w-3 h-3 ml-1" /> : <ArrowDownIcon className="w-3 h-3 ml-1" />
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <ArrowPathIcon className="w-8 h-8 mx-auto animate-spin text-gray-500" />
        <p className="mt-2 text-gray-600">Loading Orders...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12 bg-red-50 p-6 rounded-lg">
        <XCircleIcon className="w-12 h-12 mx-auto text-red-500" />
        <p className="mt-4 text-red-700 font-semibold">Failed to load orders</p>
        <p className="text-red-600">{error}</p>
        <button onClick={fetchOrders} className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white shadow-sm rounded-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center mb-6">
        <ShoppingBagIcon className="h-7 w-7 mr-3 text-gray-600" />
        Order Management
      </h2>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-grow">
          <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Order ID or Distributor..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-5 h-5 text-gray-500" />
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th 
                onClick={() => handleSort('id')} 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center">
                  Order ID
                  {renderSortArrow('id')}
                </div>
              </th>
              <th 
                onClick={() => handleSort('distributor')} 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center">
                  Distributor
                  {renderSortArrow('distributor')}
                </div>
              </th>
              <th 
                onClick={() => handleSort('createdAt')} 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center">
                  Order Date
                  {renderSortArrow('createdAt')}
                </div>
              </th>
              <th 
                onClick={() => handleSort('total')} 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center">
                  Total Amount
                  {renderSortArrow('total')}
                </div>
              </th>
              <th 
                onClick={() => handleSort('status')} 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center">
                  Order Status
                  {renderSortArrow('status')}
                </div>
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedAndFilteredOrders.map(order => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                  #{order.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {getDistributorName(order.distributorId)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {new Date(order.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                  {formatCurrency(order.total)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                    order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                    order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                    order.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <button 
                    onClick={() => handleViewOrder(order)} 
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    title="View Order Details"
                  >
                    <EyeIcon className="w-4 h-4 mr-1" />
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-6xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <ShoppingBagIcon className="w-6 h-6 mr-2 text-blue-600" />
                  Order Details - #{selectedOrder.id}
                </h3>
                <button
                  onClick={() => {
                    setSelectedOrder(null)
                    setDistributorDetails(null)
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              {/* Main Content Grid */}
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Left Column - Distributor Information */}
                <div className="space-y-6">
                  {/* Distributor Details */}
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <UserGroupIcon className="w-5 h-5 mr-2 text-blue-600" />
                      Distributor Information
                    </h4>
                    {loadingDistributor ? (
                      <div className="animate-pulse space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    ) : distributorDetails ? (
                      <div className="space-y-3 text-sm">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-gray-600 font-medium">Name:</span>
                            <p className="text-gray-900">{distributorDetails.fullName}</p>
                          </div>
                          <div>
                            <span className="text-gray-600 font-medium">Email:</span>
                            <p className="text-gray-900">{distributorDetails.email}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-gray-600 font-medium">Phone:</span>
                            <p className="text-gray-900">{distributorDetails.phone || 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-gray-600 font-medium">Status:</span>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              distributorDetails.isActive 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {distributorDetails.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>
                        <div>
                          <span className="text-gray-600 font-medium">Member Since:</span>
                          <p className="text-gray-900">
                            {new Date(distributorDetails.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                        {distributorDetails.lastLogin && (
                          <div>
                            <span className="text-gray-600 font-medium">Last Login:</span>
                            <p className="text-gray-900">
                              {new Date(distributorDetails.lastLogin).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        )}
                        
                        {/* Company Information */}
                        {distributorDetails.companies && distributorDetails.companies.length > 0 && (
                          <div className="pt-3 border-t border-blue-200">
                            <span className="text-gray-600 font-medium">Company:</span>
                            {distributorDetails.companies.map((company: any, index: number) => (
                              <div key={index} className="mt-2 p-3 bg-white rounded border">
                                <p className="font-medium text-gray-900">{company.name}</p>
                                {company.legalName && company.legalName !== company.name && (
                                  <p className="text-sm text-gray-600">Legal Name: {company.legalName}</p>
                                )}
                                {company.industry && (
                                  <p className="text-sm text-gray-600">Industry: {company.industry}</p>
                                )}
                                {company.website && (
                                  <p className="text-sm text-gray-600">
                                    Website: <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{company.website}</a>
                                  </p>
                                )}
                                {company.description && (
                                  <p className="text-sm text-gray-600">{company.description}</p>
                                )}
                                <div className="flex items-center gap-2 mt-2">
                                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                                    company.approvalStatus === 'approved' ? 'bg-green-100 text-green-800' :
                                    company.approvalStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                  }`}>
                                    {company.approvalStatus || 'Unknown'}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    Role: {company.userRole || 'Member'}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">Unable to load distributor details</p>
                    )}
                  </div>

                  {/* Shipping Address */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <MapPinIcon className="w-5 h-5 mr-2" />
                      Shipping Address
                    </h4>
                    <div className="text-sm text-gray-700">
                      <p>{selectedOrder.shippingAddress.street}</p>
                      <p>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}</p>
                      <p>{selectedOrder.shippingAddress.country}</p>
                    </div>
                  </div>
                </div>

                {/* Right Column - Order Information */}
                <div className="space-y-6">
                  {/* Current Status */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <ClockIcon className="w-5 h-5 mr-2" />
                      Current Order Status
                    </h4>
                    <div className="flex items-center justify-center p-4">
                      <span className={`px-6 py-3 text-lg font-semibold rounded-full ${
                        selectedOrder.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                        selectedOrder.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                        selectedOrder.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                        selectedOrder.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {selectedOrder.status}
                      </span>
                    </div>
                  </div>

                  {/* Order Information */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <CreditCardIcon className="w-5 h-5 mr-2" />
                      Order Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order ID:</span>
                        <span className="font-medium">#{selectedOrder.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order Date:</span>
                        <span className="font-medium">
                          {new Date(selectedOrder.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Updated:</span>
                        <span className="font-medium">
                          {new Date(selectedOrder.updatedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="text-gray-600">Total Amount:</span>
                        <span className="font-bold text-xl text-green-600">{formatCurrency(selectedOrder.total)}</span>
                      </div>
                      {selectedOrder.trackingNumber && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Tracking Number:</span>
                          <span className="font-medium text-blue-600">{selectedOrder.trackingNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="mt-6">
                <h4 className="font-semibold text-gray-900 mb-3">Order Items</h4>
                <div className="border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedOrder.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 text-sm text-gray-900 font-medium">{item.productId}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{item.quantity}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{formatCurrency(item.price)}</td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            {formatCurrency(item.quantity * item.price)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50">
                        <td colSpan={3} className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                          Total:
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-gray-900">
                          {formatCurrency(selectedOrder.total)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex justify-center space-x-4 pt-6 border-t">
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id, 'Cancelled')}
                  disabled={processingOrder || selectedOrder.status === 'Cancelled' || selectedOrder.status === 'Delivered'}
                  className="px-6 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium"
                >
                  <XCircleIcon className="w-5 h-5 mr-2" />
                  Cancel Order
                </button>
                
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id, 'Processing')}
                  disabled={processingOrder || selectedOrder.status === 'Processing' || selectedOrder.status === 'Shipped' || selectedOrder.status === 'Delivered' || selectedOrder.status === 'Cancelled'}
                  className="px-6 py-3 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium"
                >
                  <ArrowPathIcon className="w-5 h-5 mr-2" />
                  Processing
                </button>
                
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id, 'Delivered')}
                  disabled={processingOrder || selectedOrder.status === 'Delivered' || selectedOrder.status === 'Cancelled'}
                  className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium"
                >
                  <CheckCircleIcon className="w-5 h-5 mr-2" />
                  Completed
                </button>
              </div>

              {/* Modal Footer */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {
                    setSelectedOrder(null)
                    setDistributorDetails(null)
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
