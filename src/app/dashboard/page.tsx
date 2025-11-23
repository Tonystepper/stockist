'use client'

import { SearchBar } from '@/components/search/SearchBar'
import { FeaturedCategories } from '@/components/home/FeaturedCategories'
import { RecentOrders } from '@/components/home/RecentOrders'
import { QuickStats } from '@/components/home/QuickStats'
import { CustomerGroupBadge } from '@/components/pricing/CustomerGroupBadge'
import { getCurrentDistributor } from '@/lib/mockData'
import { AnnouncementsWidget } from '@/components/home/AnnouncementsWidget'
import { useAuth } from '@/contexts/AuthContext'

export default function DashboardPage() {
  const { currentUser } = useAuth()
  const distributor = currentUser ? getCurrentDistributor(currentUser.id) : null
  
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {currentUser?.name || 'User'}
        </h1>
        <p className="text-gray-600">
          Find and order products at wholesale prices with just a few clicks.
        </p>
        {distributor && (
          <p className="text-sm text-gray-500 mt-2">
            Company: {distributor.company}
          </p>
        )}
      </div>

      {/* Customer Group Display */}
      {distributor && <CustomerGroupBadge />}

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <SearchBar placeholder="Search products by name, SKU, or category..." />
      </div>

      {/* Quick Stats */}
      <QuickStats />

      {/* Featured Categories */}
      <FeaturedCategories />

      {/* Announcements Widget - positioned below categories */}
      <AnnouncementsWidget />

      {/* Recent Orders */}
      <RecentOrders />
    </div>
  )
}
