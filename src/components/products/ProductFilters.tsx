'use client'

import { useState, useEffect } from 'react'
import { XMarkIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline'

interface Category {
  id: number
  name: string
  description: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

const fallbackCategories = [
  { id: 1, name: 'Electronics', description: 'Electronic devices and components', is_active: true },
  { id: 2, name: 'Tools', description: 'Hardware tools and equipment', is_active: true },
  { id: 3, name: 'Accessories', description: 'Various accessories and add-ons', is_active: true },
  { id: 4, name: 'Software', description: 'Software products and licenses', is_active: true },
  { id: 5, name: 'Services', description: 'Service packages and subscriptions', is_active: true }
]



interface ProductFiltersProps {
  filters: any
  onFiltersChange: (filters: any) => void
  onClose?: () => void
  isMobile?: boolean
  className?: string
}

interface ExpandedSections {
  [key: string]: boolean;
  categories: boolean;
  price: boolean;
  availability: boolean;
}

export function ProductFilters({ 
  filters, 
  onFiltersChange, 
  onClose, 
  isMobile = false,
  className = '' 
}: ProductFiltersProps) {
  const [categories, setCategories] = useState<Category[]>(fallbackCategories)
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({
    categories: true,
    price: true,
    availability: true,
  })

  // Load categories from API
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setIsLoadingCategories(true)
        const response = await fetch('/api/categories')
        const result = await response.json()
        
        if (result.success && result.categories) {
          console.log('📁 Loaded categories from API:', result.categories.length, `(${result.source})`)
          setCategories(result.categories)
        } else {
          console.log('📁 Using fallback categories')
          setCategories(fallbackCategories)
        }
      } catch (error) {
        console.error('Error loading categories:', error)
        setCategories(fallbackCategories)
      } finally {
        setIsLoadingCategories(false)
      }
    }

    loadCategories()
  }, [])

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const newCategories = checked 
      ? [...filters.categories, categoryId]
      : filters.categories.filter((id: string) => id !== categoryId)
    
    onFiltersChange({
      ...filters,
      categories: newCategories
    })
  }

  const handlePriceChange = (min: number, max: number) => {
    onFiltersChange({
      ...filters,
      priceRange: [min, max]
    })
  }

  const clearAllFilters = () => {
    onFiltersChange({
      categories: [],
      priceRange: [0, 10000],
    })
  }

  return (
    <div className={`bg-white ${isMobile ? 'h-full flex flex-col' : 'rounded-lg shadow-sm'} ${className}`}>
      {/* Header */}
      <div className={`${isMobile ? 'border-b' : ''} p-6 ${isMobile ? 'flex-shrink-0' : ''}`}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={clearAllFilters}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear All
            </button>
            {isMobile && (
              <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
                <XMarkIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters Content */}
      <div className={`${isMobile ? 'flex-1 overflow-y-auto' : ''} space-y-6 p-6`}>
        {/* Categories */}
        <div>
          <button
            onClick={() => toggleSection('categories')}
            className="flex items-center justify-between w-full text-left"
          >
            <h4 className="font-medium text-gray-900">Categories</h4>
            {expandedSections.categories ? (
              <ChevronUpIcon className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronDownIcon className="h-4 w-4 text-gray-500" />
            )}
          </button>
          {expandedSections.categories && (
            <div className="mt-3 space-y-2">
              {isLoadingCategories ? (
                <div className="text-sm text-gray-500">Loading categories...</div>
              ) : (
                categories.map((category) => (
                  <label key={category.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.categories.includes(category.id.toString())}
                      onChange={(e) => handleCategoryChange(category.id.toString(), e.target.checked)}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">{category.name}</span>
                  </label>
                ))
              )}
            </div>
          )}
        </div>

        {/* Price Range */}
        <div>
          <button
            onClick={() => toggleSection('price')}
            className="flex items-center justify-between w-full text-left"
          >
            <h4 className="font-medium text-gray-900">Price Range</h4>
            {expandedSections.price ? (
              <ChevronUpIcon className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronDownIcon className="h-4 w-4 text-gray-500" />
            )}
          </button>
          {expandedSections.price && (
            <div className="mt-3 space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.priceRange[0]}
                  onChange={(e) => handlePriceChange(Number(e.target.value), filters.priceRange[1])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500"
                />
                <span className="text-gray-500">to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.priceRange[1]}
                  onChange={(e) => handlePriceChange(filters.priceRange[0], Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-1 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <div className="text-xs text-gray-500">
                Current range: ${filters.priceRange[0]} - ${filters.priceRange[1]}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

