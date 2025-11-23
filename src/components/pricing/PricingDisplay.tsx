'use client'

import { useState } from 'react'
import { PricingTier } from '@/types/pricing'
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline'

interface PricingDisplayProps {
  tiers: PricingTier[]
  customerGroupName: string
  customerGroupColor: string
  selectedQuantity?: number
  onQuantityChange?: (quantity: number) => void
}

export function PricingDisplay({ 
  tiers, 
  customerGroupName, 
  customerGroupColor,
  selectedQuantity = 1,
  onQuantityChange 
}: PricingDisplayProps) {
  const [showAllTiers, setShowAllTiers] = useState(false)

  const getCurrentPrice = (quantity: number): number => {
    const tier = tiers.find(t => 
      quantity >= t.minQuantity && (t.maxQuantity === null || quantity <= t.maxQuantity)
    )
    return tier ? tier.price : tiers[0].price
  }

  const currentPrice = getCurrentPrice(selectedQuantity)
  const maxSavings = tiers.length > 1 ? ((tiers[0].price - tiers[tiers.length - 1].price) / tiers[0].price * 100) : 0

  const formatTierRange = (tier: PricingTier): string => {
    if (tier.maxQuantity === null) {
      return `${tier.minQuantity}+`
    }
    if (tier.minQuantity === tier.maxQuantity) {
      return `${tier.minQuantity}`
    }
    return `${tier.minQuantity}-${tier.maxQuantity}`
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${customerGroupColor}`}>
            {customerGroupName}
          </span>
          <span className="text-sm text-gray-500">Pricing</span>
        </div>
        {maxSavings > 0 && (
          <span className="text-xs text-green-600 font-medium">
            Save up to {maxSavings.toFixed(0)}%
          </span>
        )}
      </div>

      {/* Current Price Display */}
      <div className="mb-4">
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold text-gray-900">KES {currentPrice.toFixed(2)}</span>
          <span className="text-sm text-gray-500">per unit</span>
        </div>
        {selectedQuantity > 1 && (
          <div className="text-sm text-gray-600 mt-1">
            Total: KES {(currentPrice * selectedQuantity).toFixed(2)} ({selectedQuantity} units)
          </div>
        )}
      </div>

      {/* Quantity Selector */}
      {onQuantityChange && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Quantity
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              min="1"
              value={selectedQuantity}
              onChange={(e) => onQuantityChange(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-24 px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-green-500 focus:border-green-500"
            />
            <span className="text-sm text-gray-500">units</span>
          </div>
        </div>
      )}

      {/* Tier Breakdown */}
      <div>
        <button
          onClick={() => setShowAllTiers(!showAllTiers)}
          className="flex items-center justify-between w-full text-left text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          <span>Volume Pricing</span>
          {showAllTiers ? (
            <ChevronUpIcon className="h-4 w-4" />
          ) : (
            <ChevronDownIcon className="h-4 w-4" />
          )}
        </button>

        {showAllTiers && (
          <div className="mt-3 space-y-2">
            {tiers.map((tier, index) => {
              const isCurrentTier = selectedQuantity >= tier.minQuantity && 
                (tier.maxQuantity === null || selectedQuantity <= tier.maxQuantity)
              
              return (
                <div
                  key={index}
                  className={`flex items-center justify-between p-2 rounded text-sm ${
                    isCurrentTier ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                  }`}
                >
                  <span className={`font-medium ${isCurrentTier ? 'text-green-700' : 'text-gray-600'}`}>
                    {formatTierRange(tier)} units
                  </span>
                  <span className={`font-bold ${isCurrentTier ? 'text-green-700' : 'text-gray-900'}`}>
                    KES {tier.price.toFixed(2)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Savings Indicator */}
      {tiers.length > 1 && selectedQuantity >= tiers[1].minQuantity && (
        <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded text-sm">
          <div className="text-green-800">
            <span className="font-medium">Volume Discount Applied!</span>
            <div className="text-xs mt-1">
              You&apos;re saving KES {((tiers[0].price - currentPrice) * selectedQuantity).toFixed(2)} 
              vs. single unit pricing
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

