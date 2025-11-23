'use client'

import { useState, useEffect } from 'react'
import { SearchBar } from '@/components/search/SearchBar'
import { ProductFilters } from '@/components/products/ProductFilters'
import { ProductGrid } from '@/components/products/ProductGrid'
import { ProductSort } from '@/components/products/ProductSort'
import { AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline'

export default function ProductsPage() {
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [filters, setFilters] = useState({
    categories: [],
    priceRange: [0, 10000],
    inStock: false,
  })
  const [sortBy, setSortBy] = useState('name')
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Catalog</h1>
        <SearchBar placeholder="Search by product name, SKU, or description..." onSearch={setSearchQuery} />
      </div>

      {/* Filters and Sort Controls */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="lg:hidden inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <AdjustmentsHorizontalIcon className="h-4 w-4 mr-2" />
              Filters
            </button>
            <div className="text-sm text-gray-600">
              Showing 1,247 products
            </div>
          </div>
          <ProductSort sortBy={sortBy} onSortChange={setSortBy} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Filters - Desktop */}
        <div className="hidden lg:block lg:w-64 flex-shrink-0">
          <ProductFilters 
            filters={filters} 
            onFiltersChange={setFilters}
            className="sticky top-24"
          />
        </div>

        {/* Mobile Filters Overlay */}
        {isFilterOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50">
            <div className="absolute right-0 top-0 h-full w-80 max-w-full bg-white shadow-xl">
              <ProductFilters 
                filters={filters} 
                onFiltersChange={setFilters}
                onClose={() => setIsFilterOpen(false)}
                isMobile
              />
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="flex-1">
          <ProductGrid 
            filters={filters} 
            sortBy={sortBy} 
            searchQuery={searchQuery}
          />
        </div>
      </div>
    </div>
  )
}