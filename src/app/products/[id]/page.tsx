'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeftIcon, HeartIcon as HeartOutlineIcon, ShareIcon } from '@heroicons/react/24/outline'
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

export default function ProductDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string
  
  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [isFavorite, setIsFavorite] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [addToCartMessage, setAddToCartMessage] = useState<string | null>(null)
  
  // Get current user's customer group for pricing
  const distributor = getCurrentDistributor(currentUser.distributorId || '1')
  const customerGroup = distributor ? getCustomerGroup(distributor.customerGroupId) : null

  // Cart management functions
  const handleAddToCart = async () => {
    if (!product) return;
    
    setIsAddingToCart(true);
    try {
      // Get existing cart from localStorage
      const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
      
      // Check if product already exists in cart
      const existingItemIndex = existingCart.findIndex((item: any) => String(item.productId) === String(product.id));
      
      if (existingItemIndex > -1) {
        // Update quantity if product already exists
        existingCart[existingItemIndex].quantity += quantity;
      } else {
        // Add new item to cart
        const cartItem = {
          id: Date.now(), // Simple ID generation
          productId: String(product.id), // Ensure consistent string type
          productName: product.name,
          quantity: quantity,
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
      setAddToCartMessage(`Added ${quantity} ${product.name} to cart!`);
      setTimeout(() => setAddToCartMessage(null), 3000);
      
    } catch (error) {
      console.error('Error adding to cart:', error);
      setAddToCartMessage('Error adding to cart. Please try again.');
      setTimeout(() => setAddToCartMessage(null), 3000);
    } finally {
      setIsAddingToCart(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchProduct()
    }
  }, [productId])

  const fetchProduct = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/products/${productId}`)
      if (!response.ok) {
        if (response.status === 404) {
          setError('Product not found')
        } else {
          throw new Error('Failed to fetch product')
        }
        return
      }
      const data = await response.json()
      setProduct(data)
    } catch (err) {
      console.error('Error fetching product:', err)
      setError('Failed to load product details')
    } finally {
      setIsLoading(false)
    }
  }

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite)
    // Save to favorites logic here
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 w-32 bg-gray-300 rounded mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-gray-300 rounded-lg"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-300 rounded w-3/4"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                <div className="h-20 bg-gray-300 rounded"></div>
                <div className="h-10 bg-gray-300 rounded w-1/3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/products" className="inline-flex items-center text-green-600 hover:text-green-700 mb-6">
            <ArrowLeftIcon className="w-4 h-4 mr-1" />
            Back to Products
          </Link>
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              {error === 'Product not found' ? 'Product Not Found' : 'Error Loading Product'}
            </h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <Link 
              href="/products"
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const minOrder = product.moq || 1
  const hasQuantityError = quantity < minOrder

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <Link href="/products" className="inline-flex items-center text-green-600 hover:text-green-700">
            <ArrowLeftIcon className="w-4 h-4 mr-1" />
            Back to Products
          </Link>
        </nav>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={product.images[selectedImage]?.url || '/api/placeholder/400/400'}
                  alt={product.images[selectedImage]?.alt || product.name}
                  className="w-full h-full object-cover"
                />
                {product.images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    {product.images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`w-3 h-3 rounded-full ${
                          selectedImage === index ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
              
              {/* Thumbnail images */}
              {product.images.length > 1 && (
                <div className="flex space-x-2 overflow-x-auto">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                        selectedImage === index ? 'border-green-500' : 'border-gray-200'
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={image.alt}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="space-y-6">
              {/* Header */}
              <div>
                <div className="flex items-start justify-between mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={toggleFavorite}
                      className="p-2 text-gray-400 hover:text-red-500"
                    >
                      {isFavorite ? (
                        <HeartSolidIcon className="w-6 h-6 text-red-500" />
                      ) : (
                        <HeartOutlineIcon className="w-6 h-6" />
                      )}
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600">
                      <ShareIcon className="w-6 h-6" />
                    </button>
                  </div>
                </div>
                
                {/* Product code could go here if needed */}
                <p className="text-gray-600 mb-4">Category: {product.category}</p>
                
                {/* MOQ Information */}
                <div className="flex items-center space-x-4 mb-4">
                  <span className="text-sm text-gray-600">
                    MOQ: {minOrder} {product.unitOfMeasure || 'units'}
                  </span>
                </div>
              </div>

              {/* Pricing */}
              <div className="border-t border-b border-gray-200 py-4">
                {customerGroup && (() => {
                  const pricing = getProductPricingForGroup(product.id.toString(), customerGroup.id)
                  return pricing ? (
                    <PricingDisplay 
                      tiers={pricing.tiers}
                      customerGroupName={customerGroup.name}
                      customerGroupColor={customerGroup.color}
                      selectedQuantity={quantity}
                      onQuantityChange={setQuantity}
                    />
                  ) : (
                    <div className="text-lg font-semibold text-gray-900">
                      ${product.basePrice.toFixed(2)}
                    </div>
                  )
                })()}
              </div>

              {/* Description */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 leading-relaxed">{product.description}</p>
              </div>

              {/* Product Specifications */}
              {(product.weight || product.dimensions || product.brand) && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Specifications</h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    {product.brand && (
                      <>
                        <dt className="font-medium text-gray-900">Brand:</dt>
                        <dd className="text-gray-600">{product.brand}</dd>
                      </>
                    )}
                    {product.weight && (
                      <>
                        <dt className="font-medium text-gray-900">Weight:</dt>
                        <dd className="text-gray-600">{product.weight} kg</dd>
                      </>
                    )}
                    {product.dimensions && (
                      <>
                        <dt className="font-medium text-gray-900">Dimensions:</dt>
                        <dd className="text-gray-600">
                          {product.dimensions.length} × {product.dimensions.width} × {product.dimensions.height} cm
                        </dd>
                      </>
                    )}
                  </dl>
                </div>
              )}

              {/* Quantity and Add to Cart */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity
                  </label>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setQuantity(Math.max(minOrder, quantity - 1))}
                      disabled={quantity <= minOrder}
                      className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(minOrder, parseInt(e.target.value) || minOrder))}
                      min={minOrder}
                      className="w-20 px-3 py-2 text-center border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    />
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50"
                    >
                      +
                    </button>
                  </div>
                  
                  {hasQuantityError && (
                    <p className="text-red-500 text-sm mt-1">
                      Minimum order quantity is {minOrder}
                    </p>
                  )}
                </div>

                {/* Add to Cart Success Message */}
                {addToCartMessage && (
                  <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg mb-4">
                    {addToCartMessage}
                  </div>
                )}

                <button
                  onClick={handleAddToCart}
                  disabled={hasQuantityError || quantity === 0 || isAddingToCart}
                  className={`w-full py-3 px-6 rounded-lg font-medium transition-colors ${
                    hasQuantityError || quantity === 0 || isAddingToCart
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {isAddingToCart
                    ? 'Adding to Cart...'
                    : hasQuantityError 
                        ? `Check Quantity Requirements`
                        : 'Add to Cart'
                  }
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}