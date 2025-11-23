'use client'

import { useState } from 'react'
import { 
  BookmarkIcon, 
  ShareIcon, 
  TrashIcon, 
  PencilIcon,
  ShoppingCartIcon,
  CalendarIcon,
  EyeIcon
} from '@heroicons/react/24/outline'
import { savedCarts, currentUser, generateCartShareToken } from '@/lib/mockData'
import { SavedCart } from '@/types/pricing'

export default function SavedCartsPage() {
  const [carts, setCarts] = useState<SavedCart[]>(
    savedCarts.filter(cart => cart.userId === currentUser.id)
  )
  const [selectedCart, setSelectedCart] = useState<SavedCart | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)

  const loadCart = (cart: SavedCart) => {
    // In a real app, this would update the global cart state
    alert(`Cart "${cart.name}" loaded! Redirecting to cart page...`)
    // window.location.href = '/cart'
  }

  const deleteCart = (cartId: string) => {
    setCarts(prev => prev.filter(cart => cart.id !== cartId))
    setShowDeleteConfirm(null)
    alert('Cart deleted successfully!')
  }

  const createShareLink = (cart: SavedCart) => {
    try {
      const shareToken = generateCartShareToken(cart.id, currentUser.id)
      const shareUrl = `${window.location.origin}/cart/shared/${shareToken}`
      
      // Copy to clipboard
      navigator.clipboard.writeText(shareUrl).then(() => {
        alert(`Share link copied to clipboard!\n\nLink: ${shareUrl}`)
      }).catch(() => {
        alert(`Share link generated!\n\n${shareUrl}`)
      })
    } catch (error) {
      alert('Error generating share link. Please try again.')
    }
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

  if (carts.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <BookmarkIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">No Saved Carts</h1>
          <p className="text-gray-600 mb-6">
            Save carts from your shopping cart page to access them here.
          </p>
          <a
            href="/cart"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 inline-block"
          >
            Go to Cart
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Saved Carts</h1>
        <p className="text-gray-600">
          Manage your saved carts and generate shareable links for team collaboration.
        </p>
      </div>

      {/* Carts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {carts.map((cart) => (
          <div key={cart.id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="p-6">
              {/* Cart Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{cart.name}</h3>
                  {cart.description && (
                    <p className="text-sm text-gray-600 mb-2">{cart.description}</p>
                  )}
                  <div className="flex items-center text-sm text-gray-500 space-x-4">
                    <div className="flex items-center space-x-1">
                      <CalendarIcon className="w-4 h-4" />
                      <span>Updated {formatDate(cart.updatedAt)}</span>
                    </div>
                    {cart.isShared && (
                      <div className="flex items-center space-x-1 text-green-600">
                        <ShareIcon className="w-4 h-4" />
                        <span>Shared</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedCart(cart)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                    title="View details"
                  >
                    <EyeIcon className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(cart.id)}
                    className="p-2 text-red-400 hover:text-red-600"
                    title="Delete cart"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Cart Stats */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Items</span>
                  <span className="font-medium">{cart.items.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Value</span>
                  <span className="font-bold text-lg">KES {cart.totalValue.toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  onClick={() => loadCart(cart)}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2"
                >
                  <ShoppingCartIcon className="w-4 h-4" />
                  <span>Load Cart</span>
                </button>
                <button
                  onClick={() => createShareLink(cart)}
                  className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 flex items-center justify-center space-x-2"
                >
                  <ShareIcon className="w-4 h-4" />
                  <span>Share Cart</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Details Modal */}
      {selectedCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">{selectedCart.name}</h3>
                <button
                  onClick={() => setSelectedCart(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              {selectedCart.description && (
                <p className="text-gray-600 mt-2">{selectedCart.description}</p>
              )}
            </div>
            
            <div className="p-6">
              <h4 className="font-medium text-gray-900 mb-4">Cart Items ({selectedCart.items.length})</h4>
              <div className="space-y-4">
                {selectedCart.items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h5 className="font-medium text-gray-900">{item.productName}</h5>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">KES {item.price.toFixed(2)} each</p>
                      <p className="text-sm text-gray-600">
                        Total: KES {(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Cart Total:</span>
                  <span className="text-xl font-bold text-gray-900">
                    KES {selectedCart.totalValue.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Cart</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this saved cart? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => deleteCart(showDeleteConfirm)}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}