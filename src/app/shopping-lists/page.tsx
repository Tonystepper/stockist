'use client'

import { useState } from 'react'
import { 
  PlusIcon, 
  HeartIcon, 
  ShoppingCartIcon, 
  TrashIcon, 
  PencilIcon,
  EyeIcon,
  DocumentDuplicateIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { getShoppingListsForDistributor, currentUser, addToCart, createShoppingList, deleteShoppingList } from '@/lib/mockData'
import { ShoppingList, CartItem } from '@/types/pricing'

export default function ShoppingListsPage() {
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>(() => getShoppingListsForDistributor(currentUser.id))
  const [selectedList, setSelectedList] = useState<ShoppingList | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [newListDescription, setNewListDescription] = useState('')

  const handleCreateList = () => {
    if (!newListName.trim()) return

    // In a real app, this would get items from current cart
    const mockCartItems: CartItem[] = [
      {
        id: Date.now(),
        productId: 1,
        productName: 'Wireless Bluetooth Headphones Pro',
        quantity: 5,
        price: 89.99,
        image: '/api/placeholder/300/300'
      }
    ]

    const newList = createShoppingList(
      newListName,
      mockCartItems,
      currentUser.id,
      newListDescription || undefined
    )

    setShoppingLists((prev: ShoppingList[]) => [...prev, newList])
    setNewListName('')
    setNewListDescription('')
    setIsCreating(false)
    setSelectedList(newList)
  }

  const handleDeleteList = (listId: string) => {
    if (confirm('Are you sure you want to delete this shopping list?')) {
      if (deleteShoppingList(listId)) {
        setShoppingLists((prev: ShoppingList[]) => prev.filter((list: ShoppingList) => list.id !== listId))
        if (selectedList?.id === listId) {
          setSelectedList(null)
        }
      }
    }
  }

  const handleAddListToCart = (list: ShoppingList) => {
    addToCart(list.items)
    alert(`Added ${list.items.length} items from "${list.name}" to your cart!`)
  }

  const duplicateList = (list: ShoppingList) => {
    const duplicatedList = createShoppingList(
      `${list.name} (Copy)`,
      [...list.items],
      currentUser.id,
      list.description
    )
    setShoppingLists((prev: ShoppingList[]) => [...prev, duplicatedList])
    setSelectedList(duplicatedList)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getTotalValue = (items: CartItem[]) => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Saved Shopping Lists</h1>
            <p className="text-gray-600">
              Create and manage your shopping lists for quick reordering.
            </p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <PlusIcon className="w-5 h-5" />
            <span>Create New List</span>
          </button>
        </div>
      </div>

      {/* Create New List Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Shopping List</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    List Name *
                  </label>
                  <input
                    type="text"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="e.g., Monthly Starter Kit"
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    value={newListDescription}
                    onChange={(e) => setNewListDescription(e.target.value)}
                    placeholder="Brief description of this list..."
                    rows={3}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={handleCreateList}
                  disabled={!newListName.trim()}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-300"
                >
                  Create List
                </button>
                <button
                  onClick={() => {
                    setIsCreating(false)
                    setNewListName('')
                    setNewListDescription('')
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lists Overview */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Your Lists ({shoppingLists.length})</h2>
          
          {shoppingLists.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <HeartIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No shopping lists yet</h3>
              <p className="text-gray-500 mb-4">
                Create your first shopping list to save items for quick reordering.
              </p>
              <button
                onClick={() => setIsCreating(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Create Your First List
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {shoppingLists.map((list: ShoppingList) => (
                <div
                  key={list.id}
                  className={`bg-white rounded-lg shadow-sm border p-4 cursor-pointer transition-colors ${
                    selectedList?.id === list.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedList(list)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <HeartSolidIcon className="w-5 h-5 text-red-500" />
                      <h3 className="font-semibold text-gray-900">{list.name}</h3>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          duplicateList(list)
                        }}
                        className="p-1 text-gray-400 hover:text-gray-600"
                        title="Duplicate list"
                      >
                        <DocumentDuplicateIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteList(list.id)
                        }}
                        className="p-1 text-gray-400 hover:text-red-600"
                        title="Delete list"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {list.description && (
                    <p className="text-sm text-gray-600 mb-2">{list.description}</p>
                  )}
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span>{list.items.length} items</span>
                    <span>KES {getTotalValue(list.items).toFixed(2)}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>Updated: {formatDate(list.updatedAt)}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAddListToCart(list)
                      }}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* List Details */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">List Details</h2>
          
          {selectedList ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              {/* List Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">{selectedList.name}</h3>
                    {selectedList.description && (
                      <p className="text-gray-600 mt-1">{selectedList.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                    title="Edit list"
                  >
                    <PencilIcon className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Items</p>
                    <p className="font-medium">{selectedList.items.length}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Total Value</p>
                    <p className="font-bold text-lg">KES {getTotalValue(selectedList.items).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Created</p>
                    <p className="font-medium">{formatDate(selectedList.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Last Updated</p>
                    <p className="font-medium">{formatDate(selectedList.updatedAt)}</p>
                  </div>
                </div>
              </div>

              {/* List Items */}
              <div className="p-6">
                <h4 className="font-semibold text-gray-900 mb-4">Items in this list</h4>
                
                <div className="space-y-4">
                  {selectedList.items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h5 className="font-medium text-gray-900">{item.productName}</h5>
                        <p className="text-sm text-gray-600">SKU: {item.sku}</p>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                          <p className="font-semibold">KES {(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200 space-y-3">
                  <button
                    onClick={() => handleAddListToCart(selectedList)}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center space-x-2"
                  >
                    <ShoppingCartIcon className="w-5 h-5" />
                    <span>Add All Items to Cart</span>
                  </button>
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={() => duplicateList(selectedList)}
                      className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded hover:bg-gray-50 flex items-center justify-center space-x-2"
                    >
                      <DocumentDuplicateIcon className="w-4 h-4" />
                      <span>Duplicate</span>
                    </button>
                    <button
                      onClick={() => handleDeleteList(selectedList.id)}
                      className="flex-1 border border-red-300 text-red-700 py-2 px-4 rounded hover:bg-red-50 flex items-center justify-center space-x-2"
                    >
                      <TrashIcon className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <EyeIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a List</h3>
              <p className="text-gray-500">
                Click on a shopping list to view its details and manage items.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}