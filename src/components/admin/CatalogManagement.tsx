'use client'

import { useState, useEffect } from 'react'
import { customerGroups, productVisibility, getProductVisibility, products } from '@/lib/mockData'
import { ProductVisibility } from '@/types/pricing'
import { 
  EyeIcon, 
  EyeSlashIcon, 
  PencilIcon, 
  CheckIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  CubeIcon,
  ViewColumnsIcon,
  TagIcon,
  TrashIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import AddProductFormEnhanced from './AddProductFormEnhanced'
import { CategoryManagement } from './CategoryManagement'
import { Product } from '@/types/pricing'
import { useAuth } from '@/contexts/AuthContext'

interface CatalogManagementProps {
  onVisibilityChange?: (productId: string, visibility: ProductVisibility) => void
}

export function CatalogManagement({ onVisibilityChange }: CatalogManagementProps) {
  const { currentUser } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [editingProduct, setEditingProduct] = useState<string | null>(null)
  const [tempVisibility, setTempVisibility] = useState<ProductVisibility | null>(null)
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false)
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([])
  const [activeSubsection, setActiveSubsection] = useState<string>('product-catalog')
  const [editingProductData, setEditingProductData] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Product | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)
  const itemsPerPage = 50

  // Check if user has permission to manage products (Admin or Product Manager)
  const canManageProducts = currentUser && currentUser.permissions.canManageProducts && 
    (currentUser.role === 'Admin' || currentUser.role === 'Product Manager')

  const filteredProducts = catalogProducts.filter((product: Product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Load products from API with pagination
  const loadProducts = async (page: number = 1) => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/products?status=active&page=${page}&limit=${itemsPerPage}`)
      const result = await response.json()
      
      if (result.success) {
        console.log(`📋 Loaded page ${result.page} of ${result.totalPages} (${result.products.length} products)`)
        setCatalogProducts(result.products)
        setTotalPages(result.totalPages || 1)
        setTotalProducts(result.total || 0)
        setCurrentPage(page)
      } else {
        console.error('Failed to load products:', result.error)
        // Fallback to mock data
        setCatalogProducts(products)
      }
    } catch (error) {
      console.error('Error loading products:', error)
      // Fallback to mock data
      setCatalogProducts(products)
    } finally {
      setIsLoading(false)
    }
  }

  // Load products on component mount
  useEffect(() => {
    loadProducts(1)
  }, [])

  const handleAddProduct = (newProduct: Omit<Product, 'id'> | Product) => {
    console.log('📥 CatalogManagement received new product:', newProduct)
    
    // If the product already has an ID (from API), just add it
    if ('id' in newProduct) {
      setCatalogProducts(prev => {
        const updated = [...prev, newProduct as Product]
        console.log('📋 Updated catalog products count:', updated.length)
        return updated
      })
    } else {
      // For local fallback, generate an ID
      const productWithId: Product = {
        ...newProduct,
        id: Date.now(),
      }
      setCatalogProducts(prev => {
        const updated = [...prev, productWithId]
        console.log('📋 Updated catalog products count:', updated.length)
        return updated
      })
    }
    
    setIsAddProductModalOpen(false)
    setEditingProductData(null)
    console.log('✅ Product added successfully and modal closed')
    
    // Refresh the products list to ensure consistency with database
    setTimeout(() => {
      loadProducts(currentPage)
    }, 1000)
  };

  const handleEditProduct = (product: Product) => {
    setEditingProductData(product)
    setIsAddProductModalOpen(true)
  }

  const handleDeleteProduct = async (productId: number) => {
    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setCatalogProducts(prev => prev.filter(p => p.id !== productId))
        setShowDeleteConfirm(null)
        alert('Product deleted successfully!')
      } else {
        let errorMessage = `Error: ${response.status} ${response.statusText}`
        try {
          // Try to parse a JSON error response
          const data = await response.json()
          if (data.error) {
            errorMessage = data.error
          }
        } catch (e) {
          // Ignore JSON parsing error if body is empty or not JSON
          console.log('Could not parse JSON error response.')
        }
        alert(`Error deleting product: ${errorMessage}`)
      }
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('An unexpected error occurred while deleting the product.')
    }
  }

  const handleUpdateProduct = (productData: Omit<Product, 'id'>) => {
    if (editingProductData) {
      const updatedProduct: Product = {
        ...productData,
        id: editingProductData.id,
      };
      setCatalogProducts((prev: Product[]) => 
        prev.map(p => p.id === editingProductData.id ? updatedProduct : p)
      );
      setEditingProductData(null);
      setIsAddProductModalOpen(false);
    }
  }

  const toggleProductVisibility = async (product: Product) => {
    const newStatus = product.status === 'active' ? 'inactive' : 'active';
    const isActive = newStatus === 'active';
    
    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: product.name,
          category: product.category,
          shortDescription: product.shortDescription || product.description,
          fullDescription: product.fullDescription || product.description,
          description: product.description,
          keyFeatures: product.keyFeatures || [],
          image: product.image,
          images: product.images || [],
          imageOrder: product.imageOrder || [],
          videoUrl: product.videoUrl || '',
          downloadableAssets: product.downloadableAssets || [],
          basePrice: product.basePrice || 0,
          baseCost: product.baseCost || 0,
          moq: product.moq || 1,
          visibleToGroups: product.visibleToGroups || [],
          tieredPricing: product.tieredPricing || {},
          status: newStatus
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error:', errorData);
        throw new Error(errorData.error || 'Failed to update product visibility');
      }

      // Update local state
      setCatalogProducts(prev => 
        prev.map(p => 
          p.id === product.id 
            ? { ...p, status: newStatus, isActive: isActive }
            : p
        )
      );

      alert(`Product is now ${isActive ? 'visible' : 'hidden'} to distributors`);
    } catch (error) {
      console.error('Error toggling product visibility:', error);
      alert('Failed to update product visibility: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const startEditing = (productId: string) => {
    const visibility = getProductVisibility(productId)
    setTempVisibility(visibility || {
      productId,
      visibleToGroups: [],
      hiddenFromGroups: [],
      isGloballyVisible: true,
      lastUpdated: new Date().toISOString(),
    })
    setEditingProduct(productId)
  }

  const cancelEditing = () => {
    setEditingProduct(null)
    setTempVisibility(null)
  }

  const saveVisibility = () => {
    if (tempVisibility && editingProduct) {
      onVisibilityChange?.(editingProduct, tempVisibility)
      setEditingProduct(null)
      setTempVisibility(null)
    }
  }

  const toggleGroupVisibility = (groupId: string, isVisible: boolean) => {
    if (!tempVisibility) return

    let newVisibility = { ...tempVisibility }

    if (isVisible) {
      // Add to visible groups, remove from hidden groups
      if (!newVisibility.visibleToGroups.includes(groupId)) {
        newVisibility.visibleToGroups.push(groupId)
      }
      newVisibility.hiddenFromGroups = newVisibility.hiddenFromGroups.filter(id => id !== groupId)
    } else {
      // Add to hidden groups, remove from visible groups
      if (!newVisibility.hiddenFromGroups.includes(groupId)) {
        newVisibility.hiddenFromGroups.push(groupId)
      }
      newVisibility.visibleToGroups = newVisibility.visibleToGroups.filter(id => id !== groupId)
    }

    // Update globally visible flag based on logic
    newVisibility.isGloballyVisible = newVisibility.hiddenFromGroups.length === 0

    setTempVisibility(newVisibility)
  }

  const getVisibilityStatus = (productId: string, groupId: string) => {
    const visibility = getProductVisibility(productId)
    if (!visibility) return 'visible' // Default to visible if no rules

    if (visibility.hiddenFromGroups.includes(groupId)) return 'hidden'
    if (visibility.visibleToGroups.includes(groupId)) return 'visible'
    if (visibility.isGloballyVisible) return 'visible'
    return 'hidden'
  }

  const getTempVisibilityStatus = (groupId: string) => {
    if (!tempVisibility) return 'visible'

    if (tempVisibility.hiddenFromGroups.includes(groupId)) return 'hidden'
    if (tempVisibility.visibleToGroups.includes(groupId)) return 'visible'
    if (tempVisibility.isGloballyVisible) return 'visible'
    return 'hidden'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Catalog & Inventory Management</h2>
          <p className="text-gray-600 mt-1">Manage products, pricing, inventory, and visibility</p>
        </div>
        {canManageProducts && (
          <button
            onClick={() => setIsAddProductModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Add New Product
          </button>
        )}
      </div>

      {/* Subsection Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'product-catalog', name: 'Product Catalog', icon: CubeIcon },
            { id: 'categories', name: 'Categories', icon: TagIcon, requiresPermission: true },
            { id: 'pricing-tiers', name: 'Pricing', icon: TagIcon },
            { id: 'product-visibility', name: 'Visibility', icon: EyeIcon }
          ].map((subsection) => {
            // Hide tabs if user doesn't have permission
            if (subsection.requiresPermission && !canManageProducts) return null;
            
            return (
              <button
                key={subsection.id}
                onClick={() => setActiveSubsection(subsection.id)}
                className={`
                  flex items-center py-2 px-1 border-b-2 font-medium text-sm
                  ${activeSubsection === subsection.id
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <subsection.icon className="w-5 h-5 mr-2" />
                {subsection.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Subsection Content */}
      {activeSubsection === 'product-catalog' && (
        <>
          {/* Action Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products by name or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
            </div>
          </div>

          {/* Products Table */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Base Price
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-4"></div>
                      <p className="text-gray-500">Loading products...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <CubeIcon className="h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-500">
                        {searchTerm ? 'No products found matching your search.' : 'No products found.'}
                      </p>
                      {canManageProducts && !searchTerm && (
                        <button
                          onClick={() => setIsAddProductModalOpen(true)}
                          className="mt-2 text-green-600 hover:text-green-500"
                        >
                          Add your first product
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  {/* Product Details */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <img
                          className="h-10 w-10 rounded-md object-cover"
                          src={product.image || '/api/placeholder/40/40'}
                          alt={product.name}
                        />
                      </div>
                      <div className="ml-4">
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            product.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {product.status === 'active' ? 'Visible' : 'Hidden'}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500 max-w-xs truncate">
                          {product.shortDescription || product.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  {/* Category */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 capitalize">{product.category}</div>
                  </td>
                  
                  {/* Base Price */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-sm font-medium text-gray-900">
                      ${product.basePrice?.toFixed(2) || 'N/A'}
                    </div>
                    <div className="text-xs text-gray-500">MOQ: {product.moq}</div>
                  </td>
                  
                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center space-x-2">
                      {canManageProducts && (
                        <>
                          <button
                            onClick={() => handleEditProduct(product)}
                            className="inline-flex items-center px-3 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700 transition-colors"
                          >
                            <PencilIcon className="w-3 h-3 mr-1" />
                            Edit
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(product)}
                            className="inline-flex items-center px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                          >
                            <TrashIcon className="w-3 h-3 mr-1" />
                            Delete
                          </button>
                          <button
                            onClick={() => toggleProductVisibility(product)}
                            className={`inline-flex items-center px-3 py-1 text-white text-xs rounded transition-colors ${
                              product.status === 'active' 
                                ? '!bg-green-600 hover:!bg-green-700' 
                                : '!bg-gray-500 hover:!bg-gray-600'
                            }`}
                            title={product.status === 'active' ? 'Click to hide from distributors' : 'Click to show to distributors'}
                          >
                            <EyeIcon className="w-3 h-3 mr-1" />
                            {product.status === 'active' ? 'Visible' : 'Hidden'}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-white">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalProducts)}</span> of{' '}
              <span className="font-medium">{totalProducts}</span> products
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => loadProducts(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  currentPage === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                }`}
              >
                Previous
              </button>
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = currentPage - 2 + i
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => loadProducts(pageNum)}
                      className={`px-3 py-2 text-sm font-medium rounded-md ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                })}
              </div>
              <button
                onClick={() => loadProducts(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  currentPage === totalPages
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-sm font-medium text-gray-900 mb-2">Visibility Rules</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              <EyeIcon className="w-3 h-3 mr-1" />
              Visible
            </span>
            <span>Group can see and order this product</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
              <EyeSlashIcon className="w-3 h-3 mr-1" />
              Hidden
            </span>
            <span>Product is completely invisible to this group</span>
          </div>
        </div>
        <div className="mt-3 text-xs text-gray-500">
          <strong>Note:</strong> Hidden products will not appear in search results, product grids, categories, or any navigation for the restricted groups.
        </div>
      </div>
        </>
      )}

      {/* Categories Subsection */}
      {activeSubsection === 'categories' && canManageProducts && (
        <CategoryManagement />
      )}

      {/* Inventory Management Subsection */}
      {activeSubsection === 'inventory-management' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-center py-12">
            <ViewColumnsIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">Inventory Management</h3>
            <p className="mt-2 text-gray-500">
              Track stock levels, manage availability, and monitor inventory movements.
            </p>
            <p className="mt-2 text-sm text-gray-400">
              This feature is coming soon in a future update.
            </p>
          </div>
        </div>
      )}

      {/* Pricing Tiers Subsection */}
      {activeSubsection === 'pricing-tiers' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-center py-12">
            <TagIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">Pricing Tiers</h3>
            <p className="mt-2 text-gray-500">
              Manage customer group pricing, volume discounts, and special pricing rules.
            </p>
            <p className="mt-2 text-sm text-gray-400">
              This feature is coming soon in a future update.
            </p>
          </div>
        </div>
      )}

      {/* Product Visibility Subsection */}
      {activeSubsection === 'product-visibility' && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-center py-12">
            <EyeIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">Product Visibility</h3>
            <p className="mt-2 text-gray-500">
              Control which customer groups can see specific products and manage visibility rules.
            </p>
            <p className="mt-2 text-sm text-gray-400">
              Use the Product Catalog tab above to manage individual product visibility settings.
            </p>
          </div>
        </div>
      )}

      {isAddProductModalOpen && (
        <AddProductFormEnhanced 
          onAddProduct={editingProductData ? handleUpdateProduct : handleAddProduct}
          onClose={() => {
            setIsAddProductModalOpen(false)
            setEditingProductData(null)
          }}
          initialData={editingProductData}
          mode={editingProductData ? 'edit' : 'add'}
        />
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
          <div className="bg-white rounded-lg p-6 shadow-xl">
            <div className="flex items-start">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-600" aria-hidden="true" />
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Delete Product
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">
                    Are you sure you want to delete "{showDeleteConfirm.name}"? This will permanently remove the product from the system. This action cannot be undone.
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={() => handleDeleteProduct(showDeleteConfirm.id)}
              >
                Delete
              </button>
              <button
                type="button"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
                onClick={() => setShowDeleteConfirm(null)}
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

