'use client'

import Link from 'next/link'
import { ChevronRightIcon } from '@heroicons/react/24/outline'

const recentOrders = [
  {
    id: 'ORD-2024-001',
    date: '2024-01-15',
    status: 'Delivered',
    total: 'KES 318,500.00',
    items: 12,
    statusColor: 'text-green-600',
    statusBg: 'bg-green-100',
  },
  {
    id: 'ORD-2024-002',
    date: '2024-01-10',
    status: 'In Transit',
    total: 'KES 245,700.00',
    items: 8,
    statusColor: 'text-green-600',
    statusBg: 'bg-green-100',
  },
  {
    id: 'ORD-2024-003',
    date: '2024-01-08',
    status: 'Processing',
    total: 'KES 405,600.00',
    items: 15,
    statusColor: 'text-yellow-600',
    statusBg: 'bg-yellow-100',
  },
  {
    id: 'ORD-2024-004',
    date: '2024-01-05',
    status: 'Delivered',
    total: 'KES 128,375.00',
    items: 5,
    statusColor: 'text-green-600',
    statusBg: 'bg-green-100',
  },
]

export function RecentOrders() {
  return (
    <div className="bg-gray-100 rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
          <p className="text-gray-600 mt-1">Track your latest purchases</p>
        </div>
        <Link
          href="/orders"
          className="inline-flex items-center text-green-600 hover:text-green-700 font-medium"
        >
          View All Orders
          <ChevronRightIcon className="ml-1 h-4 w-4" />
        </Link>
      </div>

      <div className="space-y-4">
        {recentOrders.map((order) => (
          <div key={order.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-semibold text-gray-900">{order.id}</p>
                    <p className="text-sm text-gray-600">{new Date(order.date).toLocaleDateString()}</p>
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm text-gray-600">{order.items} items</p>
                    <p className="font-semibold text-gray-900">{order.total}</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${order.statusBg} ${order.statusColor}`}>
                  {order.status}
                </span>
                <Link
                  href={`/orders/${order.id}`}
                  className="text-green-600 hover:text-green-700"
                >
                  <ChevronRightIcon className="h-5 w-5" />
                </Link>
              </div>
            </div>
            
            {/* Mobile view for items and total */}
            <div className="sm:hidden mt-2 flex justify-between text-sm">
              <span className="text-gray-600">{order.items} items</span>
              <span className="font-semibold text-gray-900">{order.total}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/products"
          className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
        >
          Browse Products
        </Link>
        <Link
          href="/cart"
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          View Cart (3)
        </Link>
        <Link
          href="/orders?status=reorder"
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Reorder Previous
        </Link>
      </div>
    </div>
  )
}

