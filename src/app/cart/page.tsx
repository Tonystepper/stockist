'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { HeartIcon, TrashIcon, PlusIcon, MinusIcon, BookmarkIcon, ShareIcon, ExclamationTriangleIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import { createShoppingList, currentUser, saveCart, generateShareLink, generateCartShareToken, validateCartMOQ, getMOQProgress, getCartMOQProgress, getProduct } from '@/lib/mockData'
import { useAuth } from '@/contexts/AuthContext';
import { Product, CartItem, MOQError, MOQValidationResult } from '@/types/pricing'

export default function CartPage() {
  // Cart items loaded from localStorage
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(false)

  const { currentUser } = useAuth()
  const router = useRouter()

  // Load cart items from localStorage and database on component mount
  useEffect(() => {
    const loadCart = async () => {
      if (!currentUser?.id) {
        setIsLoading(false);
        return;
      }

      try {
        // First, check localStorage for cart items
        const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
        console.log('Found cart in localStorage:', localCart);

        if (localCart.length > 0) {
          // If we have items in localStorage, use them and sync to database
          setCartItems(localCart);
          
          // Save to database in background
          try {
            const response = await fetch('/api/cart', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                userId: currentUser.id,
                items: localCart
              })
            });
            
            if (response.ok) {
              console.log('Synced localStorage cart to database');
            }
          } catch (syncError) {
            console.error('Error syncing cart to database:', syncError);
          }
        } else {
          // If no localStorage cart, try to load from database
          const response = await fetch(`/api/cart?userId=${currentUser.id}`);
          const result = await response.json();

          if (response.ok) {
            // Handle the API response structure: { items: [...] }
            const items = result.items || [];
            console.log('Loaded cart from database:', items);
            setCartItems(items);
            
            // Update localStorage with database items
            if (items.length > 0) {
              localStorage.setItem('cart', JSON.stringify(items));
            }
          } else {
            console.log('No cart found in database or error:', result.error);
            setCartItems([]);
          }
        }
      } catch (error) {
        console.error('Error loading cart:', error);
        setCartItems([]);
      } finally {
        setIsLoading(false);
        setHasInitiallyLoaded(true);
      }
    };

    loadCart();
  }, [currentUser?.id]);

  // Listen for external cart updates
  useEffect(() => {
    const handleCartUpdate = () => {
      // Reload cart from localStorage when updated externally
      if (currentUser?.id && hasInitiallyLoaded) {
        try {
          const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
          console.log('Cart updated externally, reloading from localStorage:', localCart);
          setCartItems(localCart);
        } catch (error) {
          console.error('Error reloading cart from localStorage:', error);
        }
      }
    };

    if (hasInitiallyLoaded) {
      window.addEventListener('cartUpdated', handleCartUpdate);
    }

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, [hasInitiallyLoaded, currentUser?.id]);

  // Save cart to database and localStorage whenever cartItems change (but not on initial load)
  useEffect(() => {
    const saveCart = async () => {
      if (hasInitiallyLoaded && cartItems !== undefined && currentUser?.id) {
        try {
          // Save to localStorage first
          localStorage.setItem('cart', JSON.stringify(cartItems));
          console.log('Saved cart to localStorage:', cartItems);
          
          // Save to database
          const response = await fetch('/api/cart', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: currentUser.id,
              items: cartItems
            })
          });

          const result = await response.json();
          if (response.ok) {
            console.log('Saved cart to database:', cartItems);
          } else {
            console.error('Error saving cart to database:', result.error);
          }
        } catch (error) {
          console.error('Error saving cart:', error);
        }
      }
    };

    saveCart();
  }, [cartItems, hasInitiallyLoaded, currentUser?.id]);

  const [isCreatingList, setIsCreatingList] = useState(false)
  const [listName, setListName] = useState('')
  const [listDescription, setListDescription] = useState('')
  
  // New state for save cart functionality
  const [isSavingCart, setIsSavingCart] = useState(false)
  const [cartName, setCartName] = useState('')
  const [cartDescription, setCartDescription] = useState('')
  const [tempQuantities, setTempQuantities] = useState<{[key: number]: number}>({})
  const [showConfirmClear, setShowConfirmClear] = useState(false)
  
  // MOQ validation state
  const [moqValidation, setMoqValidation] = useState(validateCartMOQ(cartItems))
  
  // Backup cart state every 30 seconds to prevent data loss
  useEffect(() => {
    if (!isLoading) return
    
    const backupInterval = setInterval(() => {
      if (cartItems && cartItems.length > 0) {
        try {
          localStorage.setItem('cart_backup', JSON.stringify({
            items: cartItems,
            timestamp: Date.now()
          }))
          console.log('Cart backup saved')
        } catch (error) {
          console.error('Error creating cart backup:', error)
        }
      }
    }, 30000) // 30 seconds
    
    return () => clearInterval(backupInterval)
  }, [cartItems, isLoading])
  const [moqProgress, setMoqProgress] = useState(getCartMOQProgress(cartItems))

  // Update MOQ validation when cart changes
  useEffect(() => {
    const currentItems = cartItems.map(item => ({
      ...item,
      quantity: getCurrentQuantity(item.id)
    }))
    setMoqValidation(validateCartMOQ(currentItems))
    setMoqProgress(getCartMOQProgress(currentItems))
  }, [cartItems, tempQuantities])

  const updateTempQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity < 0) return
    
    // Get product MOQ for validation
    const item = cartItems.find(i => i.id === itemId)
    if (item) {
      const product = getProduct(item.productId)
      if (product && newQuantity > 0 && newQuantity < product.moq) {
        // Allow setting the quantity but show warning in UI
      }
    }
    
    setTempQuantities(prev => ({
      ...prev,
      [itemId]: newQuantity
    }))
  }

  const getCurrentQuantity = (itemId: number) => {
    return tempQuantities[itemId] !== undefined ? tempQuantities[itemId] : 
           cartItems.find(item => item.id === itemId)?.quantity || 0
  }

  const updateCart = () => {
    setCartItems(prev => 
      prev.map(item => ({
        ...item,
        quantity: getCurrentQuantity(item.id)
      })).filter(item => item.quantity > 0)
    )
    setTempQuantities({})
    alert('Cart updated successfully!')
  }

  const clearCart = () => {
    console.log('Clearing cart - user confirmed action')
    setCartItems([])
    setTempQuantities({})
    setShowConfirmClear(false)
    alert('Cart cleared successfully!')
  }

  const updateQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(itemId)
      return
    }
    
    setCartItems(prev => 
      prev.map(item => 
        item.id === itemId 
          ? { ...item, quantity: newQuantity }
          : item
      )
    )
  }

  const removeItem = (itemId: number) => {
    console.log('Removing item from cart:', itemId)
    setCartItems(prev => {
      const updatedCart = prev.filter(item => item.id !== itemId)
      console.log('Updated cart after removal:', updatedCart)
      return updatedCart
    })
  }

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0)
  }

  const saveAsShoppingList = () => {
    if (!listName.trim()) return

    const newList = createShoppingList(
      listName,
      [...cartItems],
      currentUser.id,
      listDescription || undefined
    )

    alert(`Shopping list "${listName}" created successfully!`)
    setListName('')
    setListDescription('')
    setIsCreatingList(false)
  }

  const saveCurrentCart = () => {
    if (!cartName.trim()) return

    const savedCart = saveCart(
      [...cartItems],
      cartName
    )

    alert(`Cart "${cartName}" saved successfully!`)
    setCartName('')
    setCartDescription('')
    setIsSavingCart(false)
  }

  const generateCartShareLink = () => {
    if (cartItems.length === 0) {
      alert('Cannot share an empty cart!')
      return
    }

    // First save the cart
    const savedCart = saveCart(
      [...cartItems],
      `Shared Cart - ${new Date().toLocaleDateString()}`
    )

    // Generate share link
    try {
      const shareToken = generateCartShareToken(savedCart.id, currentUser.id)
      const shareUrl = `${window.location.origin}/cart/shared/${shareToken}`
      
      // Copy to clipboard
      navigator.clipboard.writeText(shareUrl).then(() => {
        alert(`Share link copied to clipboard!\n\nAnyone from your company can use this link to copy your cart items to their own cart.\n\nLink: ${shareUrl}`)
      }).catch(() => {
        alert(`Share link generated!\n\n${shareUrl}\n\nShare this link with your team members.`)
      })
    } catch (error) {
      alert('Error generating share link. Please try again.')
    }
  }

  const proceedToCheckout = async () => {
    if (!currentUser) {
      alert('You must be logged in to proceed to checkout.')
      return
    }

    setIsSubmitting(true)
    setSubmitMessage(null)

    try {
      const orderPayload = {
        distributorId: currentUser.id,
        items: cartItems,
        total: getTotalPrice(),
        shippingAddress: 'Default Shipping Address', // Placeholder
        notes: 'Customer notes here', // Placeholder
        paymentMethod: 'On Account', // Placeholder
      };
      
      console.log('Sending order payload:', orderPayload);
      
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload),
      });

      console.log('Response status:', response.status, response.statusText);
      
      // Get the raw response text first to see what we're getting
      const responseText = await response.text();
      console.log('Raw response text:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
        console.log('Parsed response body:', result);
      } catch (parseError) {
        console.error('Failed to parse response as JSON:', parseError);
        throw new Error('Server returned invalid JSON: ' + responseText.substring(0, 200));
      }

      if (response.ok) {
        setSubmitMessage('Order placed successfully! Redirecting to dashboard...');
        // Cart will be cleared automatically when setCartItems([]) is called
        setCartItems([]);
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      } else {
        // Log full error details to console for debugging
        console.error('Order creation failed:', result);
        throw new Error(result.error || 'Failed to place order.');
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      setSubmitMessage(`Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (cartItems.length === 0 && !isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <span className="text-2xl">🛒</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
          <p className="text-gray-600 mb-6">
            Start shopping to add items to your cart.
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
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
            <p className="text-gray-600">
              Review your items and proceed to checkout when ready.
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={updateCart}
              disabled={Object.keys(tempQuantities).length === 0}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Update Cart
            </button>
            <button
              onClick={() => setShowConfirmClear(true)}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
            >
              Clear Cart
            </button>
          </div>
        </div>
        
        {/* MOQ Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Minimum Order Progress
            </span>
            <span className="text-sm text-gray-600">
              KES {moqProgress.current.toFixed(2)} / KES {moqProgress.required.toFixed(2)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-300 ${
                moqProgress.isComplete 
                  ? 'bg-green-500' 
                  : moqProgress.progress > 75 
                    ? 'bg-yellow-500' 
                    : 'bg-blue-500'
              }`}
              style={{ width: `${Math.min(100, moqProgress.progress)}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            {moqProgress.isComplete ? (
              <div className="flex items-center text-green-600 text-sm">
                <CheckCircleIcon className="w-4 h-4 mr-1" />
                <span>Minimum order requirement met!</span>
              </div>
            ) : (
              <div className="flex items-center text-amber-600 text-sm">
                <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
                              {!moqProgress.isComplete && (
                <span>KES {moqProgress.shortfall.toFixed(2)} more needed to meet minimum order</span>
              )}
              </div>
            )}
            <span className="text-xs text-gray-500">
              {moqProgress.progress.toFixed(1)}% complete
            </span>
          </div>
        </div>
        
        {/* Clear Cart Confirmation Modal */}
        {showConfirmClear && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Clear Cart</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to remove all items from your cart? This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={clearCart}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Yes, Clear Cart
                </button>
                <button
                  onClick={() => setShowConfirmClear(false)}
                  className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Items in Cart ({getTotalItems()})
              </h2>
            </div>

            <div className="divide-y divide-gray-200">
              {cartItems.map((item) => {
                const currentQuantity = getCurrentQuantity(item.id)
                const product = getProduct(item.productId)
                const hasProductMOQError = product && currentQuantity > 0 && currentQuantity < product.moq
                
                return (
                  <div key={item.id} className="p-6">
                    <div className="flex items-center space-x-4">
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900">{item.productName}</h3>
                        <p className="text-lg font-bold text-gray-900 mt-1">
                          KES {item.price.toFixed(2)} each
                        </p>
                        {product && (
                          <p className="text-xs text-gray-500 mt-1">
                            Minimum Order: {product.moq} units
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="flex flex-col items-center space-y-2">
                          <div className={`flex items-center border rounded ${
                            hasProductMOQError ? 'border-red-300 bg-red-50' : 'border-gray-300'
                          }`}>
                            <button
                              onClick={() => updateTempQuantity(item.id, currentQuantity - 1)}
                              className="p-2 hover:bg-gray-100"
                            >
                              <MinusIcon className="w-4 h-4" />
                            </button>
                            <input
                              type="number"
                              value={currentQuantity}
                              onChange={(e) => updateTempQuantity(item.id, parseInt(e.target.value) || 0)}
                              className={`w-16 px-2 py-2 text-center border-l border-r focus:outline-none ${
                                hasProductMOQError 
                                  ? 'border-red-300 bg-red-50 text-red-900' 
                                  : 'border-gray-300'
                              }`}
                              min="0"
                            />
                            <button
                              onClick={() => updateTempQuantity(item.id, currentQuantity + 1)}
                              className="p-2 hover:bg-gray-100"
                            >
                              <PlusIcon className="w-4 h-4" />
                            </button>
                          </div>
                          
                          {/* MOQ Error Message */}
                          {hasProductMOQError && (
                            <div className="text-center">
                              <div className="flex items-center text-red-600 text-xs">
                                <ExclamationTriangleIcon className="w-3 h-3 mr-1" />
                                <span>Min: {product!.moq} units</span>
                              </div>
                            </div>
                          )}
                          
                          <div className="text-center">
                            <p className="text-sm text-gray-600">Line Total:</p>
                            <p className="font-bold text-lg text-gray-900">
                                                          <span className="text-lg font-bold text-gray-900">
                              KES {(item.price * currentQuantity).toFixed(2)}
                            </span>
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => updateTempQuantity(item.id, 0)}
                          className="p-2 text-red-600 hover:text-red-700"
                          title="Remove item"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    
                    {/* Product MOQ Error Banner */}
                    {hasProductMOQError && (
                      <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center">
                          <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mr-2" />
                          <p className="text-red-800 text-sm">
                            <strong>Minimum order quantity for {item.productName} is {product!.moq} units.</strong>
                            {currentQuantity > 0 && (
                              <span className="block mt-1">
                                Current quantity: {currentQuantity} units. Please add {product!.moq - currentQuantity} more units.
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Save Cart */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Save & Share Cart</h3>
              <div className="flex items-center space-x-2">
                <BookmarkIcon className="w-6 h-6 text-blue-500" />
                <ShareIcon className="w-6 h-6 text-green-500" />
              </div>
            </div>
            
            {isSavingCart ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cart Name *
                  </label>
                  <input
                    type="text"
                    value={cartName}
                    onChange={(e) => setCartName(e.target.value)}
                    placeholder="e.g., Q4 Promo Order"
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    value={cartDescription}
                    onChange={(e) => setCartDescription(e.target.value)}
                    placeholder="Brief description of this cart..."
                    rows={2}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={saveCurrentCart}
                    disabled={!cartName.trim()}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-300"
                  >
                    Save Cart
                  </button>
                  <button
                    onClick={() => {
                      setIsSavingCart(false)
                      setCartName('')
                      setCartDescription('')
                    }}
                    className="border border-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-600">
                  Save your cart for later or generate a shareable link for team members.
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setIsSavingCart(true)}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    <BookmarkIcon className="w-5 h-5" />
                    <span>Save Cart</span>
                  </button>
                  <button
                    onClick={generateCartShareLink}
                    className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    <ShareIcon className="w-5 h-5" />
                    <span>Generate Share Link</span>
                  </button>
                </div>
                <div className="text-sm text-gray-500 mt-2">
                  <p>• Save Cart: Store your cart to continue editing later</p>
                  <p>• Share Link: Let team members copy your cart to their own</p>
                </div>
              </div>
            )}
          </div>

          {/* Save as Shopping List */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Save as Shopping List</h3>
              <HeartIcon className="w-6 h-6 text-red-500" />
            </div>
            
            {isCreatingList ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    List Name *
                  </label>
                  <input
                    type="text"
                    value={listName}
                    onChange={(e) => setListName(e.target.value)}
                    placeholder="e.g., Monthly Starter Kit"
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    value={listDescription}
                    onChange={(e) => setListDescription(e.target.value)}
                    placeholder="Brief description..."
                    rows={2}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={saveAsShoppingList}
                    disabled={!listName.trim()}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-300"
                  >
                    Save List
                  </button>
                  <button
                    onClick={() => {
                      setIsCreatingList(false)
                      setListName('')
                      setListDescription('')
                    }}
                    className="border border-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-4">
                  Save your current cart items as a shopping list for quick reordering later.
                </p>
                <button
                  onClick={() => setIsCreatingList(true)}
                  className="flex items-center space-x-2 border border-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-50"
                >
                  <HeartIcon className="w-5 h-5" />
                  <span>Save as Shopping List</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal ({getTotalItems()} items)</span>
                <span className="font-medium">KES {getTotalPrice().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="font-medium text-green-600">FREE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">VAT (16%)</span>
                <span className="font-medium">KES {(getTotalPrice() * 0.16).toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold text-gray-900">Total</span>
                  <span className="text-lg font-bold text-gray-900">
                    KES {(getTotalPrice() * 1.16).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={proceedToCheckout}
              disabled={!moqValidation.isValid || isSubmitting}
              className={`w-full py-3 px-4 rounded-lg transition-colors font-medium ${
                moqValidation.isValid
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              } ${isSubmitting ? 'opacity-50 cursor-wait' : ''}`}
            >
              {isSubmitting ? 'Placing Order...' : (moqValidation.isValid ? 'Proceed to Checkout' : 'MOQ Requirements Not Met')}
            </button>

            {submitMessage && (
              <div className={`mt-4 p-3 rounded-lg text-sm ${submitMessage.startsWith('Error') ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                {submitMessage}
              </div>
            )}

            {/* MOQ Validation Errors */}
            {!moqValidation.isValid && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start">
                  <ExclamationTriangleIcon className="w-5 h-5 text-amber-600 mr-2 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="text-amber-800 font-medium text-sm mb-2">Requirements Not Met:</h4>
                    <ul className="text-amber-700 text-sm space-y-1">
                      {moqValidation.errors.map((error: MOQError, index: number) => (
                        <li key={index}>• {error.message}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4 text-center">
              <a
                href="/products"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Continue Shopping
              </a>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="font-medium text-gray-900 mb-2">Need Help?</h4>
              <p className="text-sm text-gray-600">
                Contact our sales team for bulk pricing or special requests.
              </p>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-1">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}