'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { 
  ShoppingCartIcon, 
  ShareIcon, 
  ExclamationTriangleIcon,
  CheckIcon
} from '@heroicons/react/24/outline'
import { getSharedCart, currentUser } from '@/lib/mockData'
import { SavedCart, CartItem } from '@/types/pricing'

export default function SharedCartPage() {
  const params = useParams()
  const router = useRouter()
  const [sharedCart, setSharedCart] = useState<SavedCart | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const token = params.token as string
    if (!token) {
      setError('Invalid share link')
      setLoading(false)
      return
    }

    // Simulate API call
    setTimeout(() => {
      try {
        const cart = getSharedCart(token)
        if (cart) {
          setSharedCart(cart)
        } else {
          setError('This share link has expired or is invalid')
        }
      } catch (err) {
        setError('Error loading shared cart')
      }
      setLoading(false)
    }, 500)
  }, [params.token])

  const copyToMyCart = () => {
    if (!sharedCart) return

    // In a real app, this would add the items to the user's cart
    // For now, we'll just simulate it
    setCopied(true)
    setTimeout(() => {
      alert(`${sharedCart.items.length} items copied to your cart!`)
      router.push('/cart')
    }, 1000)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Loading Shared Cart...</h1>
          <p className="text-gray-600">Please wait while we fetch the cart details.</p>
        </div>
      </div>
    )
  }

  if (error || !sharedCart) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <ExclamationTriangleIcon className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Cart</h1>
          <p className="text-gray-600 mb-6">
            {error || 'The shared cart could not be found or has expired.'}
          </p>
          <a
            href="/products"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 inline-block"
          >
            Browse Products
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <ShareIcon className="w-6 h-6 text-green-600" />
              <h1 className="text-2xl font-bold text-gray-900">Shared Cart</h1>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">{sharedCart.name}</h2>
            {sharedCart.description && (
              <p className="text-gray-600 mb-2">{sharedCart.description}</p>
            )}
            <p className="text-sm text-gray-500">
              Shared on {formatDate(sharedCart.createdAt)} • {sharedCart.items.length} items
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 mb-1">Total Value</div>
            <div className="text-2xl font-bold text-gray-900">
              KES {sharedCart.totalValue.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Copy to Your Cart</h3>
            <p className="text-gray-600">
              Add all items from this shared cart to your own cart to continue shopping.
            </p>
          </div>
          <button
            onClick={copyToMyCart}
            disabled={copied}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              copied 
                ? 'bg-green-600 text-white'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {copied ? (
              <>
                <CheckIcon className="w-5 h-5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <ShoppingCartIcon className="w-5 h-5" />
                <span>Copy to My Cart</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Cart Items */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Cart Items ({sharedCart.items.length})
          </h3>
        </div>

        <div className="divide-y divide-gray-200">
          {sharedCart.items.map((item) => (
            <div key={item.id} className="p-6">
              <div className="flex items-center space-x-4">
                <img
                  src={item.image}
                  alt={item.productName}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h4 className="text-lg font-medium text-gray-900">{item.productName}</h4>
                  <p className="text-lg font-bold text-gray-900 mt-1">
                    KES {item.price.toFixed(2)} each
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-500 mb-1">Quantity</div>
                  <div className="text-2xl font-bold text-gray-900">{item.quantity}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500 mb-1">Line Total</div>
                  <div className="text-xl font-bold text-gray-900">
                    KES {(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold text-gray-900">
              Total ({sharedCart.items.reduce((sum, item) => sum + item.quantity, 0)} items):
            </span>
            <span className="text-2xl font-bold text-gray-900">
              KES {sharedCart.totalValue.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">How Shared Carts Work</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <h4 className="font-medium text-gray-900 mb-1">For You:</h4>
            <ul className="space-y-1">
              <li>• View all items in the shared cart</li>
              <li>• Copy items to your own cart</li>
              <li>• Modify quantities after copying</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">Privacy:</h4>
            <ul className="space-y-1">
              <li>• Only team members can access this link</li>
              <li>• Link expires after 30 days</li>
              <li>• Your personal cart remains private</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}