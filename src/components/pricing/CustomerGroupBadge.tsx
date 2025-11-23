'use client'

import { getCurrentDistributor, getCustomerGroup, currentUser } from '@/lib/mockData'
import { StarIcon, ShieldCheckIcon, SparklesIcon } from '@heroicons/react/24/solid'

const groupIcons = {
  platinum: SparklesIcon,
  gold: StarIcon,
  silver: ShieldCheckIcon,
}

export function CustomerGroupBadge() {
  const distributor = getCurrentDistributor(currentUser.id)
  const customerGroup = distributor ? getCustomerGroup(distributor.customerGroupId) : null

  if (!customerGroup) {
    return null
  }

  const IconComponent = groupIcons[customerGroup.id as keyof typeof groupIcons] || ShieldCheckIcon

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-lg ${customerGroup.color}`}>
          <IconComponent className="h-6 w-6" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Customer Group</h3>
          <div className="flex items-center space-x-2">
            <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${customerGroup.color}`}>
              {customerGroup.name}
            </span>
            <span className="text-sm text-gray-500">Member</span>
          </div>
          <p className="text-xs text-gray-600 mt-1">{customerGroup.description}</p>
        </div>
      </div>
      
      {/* Benefits Display */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Your Benefits</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">
              {customerGroup.id === 'platinum' ? '15%' : customerGroup.id === 'gold' ? '10%' : '5%'}
            </div>
            <div className="text-xs text-gray-500">Avg. Discount</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">
              {customerGroup.id === 'platinum' ? '3' : customerGroup.id === 'gold' ? '2' : '1'}
            </div>
            <div className="text-xs text-gray-500">Price Tiers</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">
              {customerGroup.id === 'platinum' ? 'Priority' : customerGroup.id === 'gold' ? 'Fast' : 'Standard'}
            </div>
            <div className="text-xs text-gray-500">Support</div>
          </div>
        </div>
      </div>
    </div>
  )
}

