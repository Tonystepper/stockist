'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { HeartIcon as HeartOutlineIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { PricingDisplay } from '@/components/pricing/PricingDisplay'
import { getCurrentDistributor, getCustomerGroup, getProductPricingForGroup, currentUser } from '@/lib/mockData'

interface Product {
  id: number | string
  name: string
  description: string
  shortDescription?: string
  category: string
  categorySlug?: string
  brand?: string
  basePrice: number
  images: Array<{
    url: string
    alt: string
    isPrimary?: boolean
  }>
  weight?: number
  dimensions?: {
    length: number
    width: number
    height: number
  }
  unitOfMeasure?: string
  moq: number // Minimum Order Quantity
  isActive: boolean
  isFeatured?: boolean
  requiresApproval?: boolean
  status: string
  createdAt?: string
  updatedAt?: string
}

interface ProductGridProps {
  searchQuery?: string
  selectedCategory?: string
  sortBy?: string
  filters?: {
    categories: string[]
    priceRange: number[]
  }
}

// Utility function to truncate text to specified number of words
const truncateWords = (text: string, wordCount: number): string => {
  const words = text.split(' ')
  if (words.length <= wordCount) return text
  return words.slice(0, wordCount).join(' ') + '...'
}

export function ProductGrid({ searchQuery, selectedCategory, sortBy, filters }: ProductGridProps) {
  const [favorites, setFavorites] = useState<string[]>([])
  const [quantities, setQuantities] = useState<{[key: string]: number}>({})
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Get current user's customer group for pricing
  const distributor = getCurrentDistributor(currentUser.distributorId || '1')
  const customerGroup = distributor ? getCustomerGroup(distributor.customerGroupId) : null

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams({
          status: 'active'
        })
        
        if (searchQuery) params.append('search', searchQuery)
        if (selectedCategory) params.append('category', selectedCategory)
        
        const response = await fetch(`/api/products?${params}`)
        if (!response.ok) {
          throw new Error('Failed to fetch products')
        }
        
        const data = await response.json()
        if (data.success) {
          setProducts(data.products)
        } else {
          throw new Error(data.error || 'Failed to load products')
        }
      } catch (error) {
        console.error('Error fetching products:', error)
        setError(error instanceof Error ? error.message : 'Failed to load products')
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchProducts()
  }, [searchQuery, selectedCategory])

  // Filter products based on client-side filters
  let filteredProducts = products

  if (filters) {
    if (filters.categories.length > 0) {
      filteredProducts = filteredProducts.filter(product =>
        filters.categories.includes(product.category)
      );
    }
    if (filters.priceRange) {
      filteredProducts = filteredProducts.filter(product =>
        product.basePrice >= filters.priceRange[0] && product.basePrice <= filters.priceRange[1]
      );
    }
  }
  
  if (searchQuery) {
    filteredProducts = filteredProducts.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }
  
  if (selectedCategory && selectedCategory !== 'all') {
    filteredProducts = filteredProducts.filter(product => 
      product.category === selectedCategory
    )
  }

  // Sort products
  if (sortBy) {
    filteredProducts = [...filteredProducts].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'price-low':
          return a.basePrice - b.basePrice
        case 'price-high':
          return b.basePrice - a.basePrice
        case 'name':
          return a.name.localeCompare(b.name)
        default:
          return 0
      }
    })
  }

  const toggleFavorite = (productId: string | number) => {
    const idStr = String(productId)
    setFavorites(prev => 
      prev.includes(idStr)
        ? prev.filter(id => id !== idStr)
        : [...prev, idStr]
    )
  }

  const addToCart = (product: Product, quantity: number = 1) => {
    const minOrder = product.moq || 1
    const selectedQuantity = quantities[String(product.id)] || quantity
    
    if (selectedQuantity < minOrder) {
      alert(`Minimum order quantity for ${product.name} is ${minOrder} units. Please select at least ${minOrder} units.`)
      return
    }
    
    try {
      // Get existing cart from localStorage
      const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
      
      // Check if product already exists in cart
      const existingItemIndex = existingCart.findIndex((item: any) => String(item.productId) === String(product.id));
      
      if (existingItemIndex > -1) {
        // Update quantity if product already exists
        existingCart[existingItemIndex].quantity += selectedQuantity;
      } else {
        // Add new item to cart
        const cartItem = {
          id: Date.now(), // Simple ID generation
          productId: String(product.id), // Ensure consistent string type
          productName: product.name,
          quantity: selectedQuantity,
          price: product.basePrice,
          image: product.images?.[0]?.url || '/api/placeholder/300/300'
        };
        existingCart.push(cartItem);
      }
      
      // Save updated cart to localStorage
      localStorage.setItem('cart', JSON.stringify(existingCart));
      console.log('Cart saved to localStorage:', existingCart);
      
      // Dispatch custom event to notify other components of cart update
      window.dispatchEvent(new CustomEvent('cartUpdated'));
      
      // Show success message
      alert(`Added ${selectedQuantity} units of ${product.name} to cart!`)
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Error adding to cart. Please try again.');
    }
  }

  const updateQuantity = (productId: string | number, quantity: number) => {
    setQuantities(prev => ({
      ...prev,
      [String(productId)]: Math.max(0, quantity)
    }))
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-xl mb-2">Loading products...</div>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-400 text-xl mb-2">Failed to load products</div>
        <p className="text-gray-600">{error}</p>
      </div>
    )
  }

  // Empty state
  if (filteredProducts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-xl mb-2">No products found</div>
        <p className="text-gray-600">Try adjusting your search or filter criteria</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {filteredProducts.map((product) => {
        const productIdStr = String(product.id)
        const isFavorite = favorites.includes(productIdStr)
        const pricing = customerGroup ? getProductPricingForGroup(productIdStr, customerGroup.id) : null
        const minOrder = product.moq || 1
        const selectedQuantity = quantities[productIdStr] || minOrder
        const hasQuantityError = selectedQuantity > 0 && selectedQuantity < minOrder
        const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0]
        
        return (
          <div key={product.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="relative">
              <img
                src={primaryImage?.url || '/api/placeholder/300/300'}
                alt={primaryImage?.alt || product.name}
                className="w-full h-48 object-cover"
              />
              <button
                onClick={() => toggleFavorite(product.id)}
                className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-shadow"
              >
                {isFavorite ? (
                  <HeartSolidIcon className="w-5 h-5 text-red-500" />
                ) : (
                  <HeartOutlineIcon className="w-5 h-5 text-gray-400" />
                )}
              </button>
              
              {/* MOQ Badge */}
              <div className="absolute top-3 left-3 bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                MOQ: {minOrder}
              </div>
            </div>
            
            <div className="p-4 flex flex-col flex-1">
              {/* Variable Content Section */}
              <div className="flex-1 mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
                <p className="text-sm text-gray-600 mb-3 h-10 line-clamp-2">
                  {truncateWords(product.description, 10)}
                </p>
                
                {/* MOQ Information */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-gray-500">
                    Min Order: {minOrder} units
                  </span>
                </div>
                
                {/* Pricing Display */}
                <div>
                  {customerGroup && pricing && (
                    <PricingDisplay
                      tiers={pricing.tiers}
                      customerGroupName={customerGroup.name}
                      customerGroupColor={customerGroup.color}
                      selectedQuantity={selectedQuantity}
                      onQuantityChange={(qty) => updateQuantity(product.id, qty)}
                    />
                  )}
                </div>
              </div>
              
              {/* Fixed Read More Button */}
              <Link 
                href={`/products/${product.id}`}
                className="w-full py-2 px-4 rounded-lg transition-colors font-medium bg-green-600 text-white hover:bg-green-700 text-center block"
              >
                Read More
              </Link>
            </div>
          </div>
        )
      })}
    </div>
  )
}

