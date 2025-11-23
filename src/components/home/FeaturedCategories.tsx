'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronRightIcon, TagIcon } from '@heroicons/react/24/outline'
import { Category } from '@/types'

export function FeaturedCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/categories')
        if (!response.ok) {
          throw new Error('Failed to fetch categories')
        }
        const data = await response.json()
        // Take the top 6 categories for the featured section, sorted by name
        const sortedCategories = data.categories
          .sort((a: Category, b: Category) => a.name.localeCompare(b.name))
          .slice(0, 6);
        setCategories(sortedCategories)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred')
        console.error("Error fetching categories:", err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCategories()
  }, [])

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Browse Categories</h2>
          <p className="text-gray-600 mt-1">Find products in your preferred categories</p>
        </div>
        <Link
          href="/products" // Changed to link to all products page
          className="inline-flex items-center text-green-600 hover:text-green-700 font-medium"
        >
          View All
          <ChevronRightIcon className="ml-1 h-4 w-4" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-8 text-red-500">
          <p>Could not load categories. {error}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group block bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors duration-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors flex items-center">
                    <TagIcon className="h-5 w-5 mr-2 text-gray-400" />
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1 truncate">{category.description}</p>
                </div>
                <ChevronRightIcon className="h-5 w-5 text-gray-400 group-hover:text-green-500 transition-colors ml-4 flex-shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Quick Action Buttons */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/products?filter=new"
          className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
        >
          New Arrivals
        </Link>
        <Link
          href="/products?filter=on_sale"
          className="inline-flex items-center px-4 py-2 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 transition-colors"
        >
          On Sale
        </Link>
        <Link
          href="/products?filter=featured"
          className="inline-flex items-center px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors"
        >
          Featured Products
        </Link>
      </div>
    </div>
  )
}

