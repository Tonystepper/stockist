'use client'

import { useState, useEffect } from 'react'
import { Product } from '@/types/pricing'
import { customerGroups } from '@/lib/mockData'
import { 
  PlusIcon,
  XMarkIcon,
  ArrowUpOnSquareIcon,
  CurrencyDollarIcon,
  HashtagIcon,
  CubeIcon,
  TagIcon,
  InboxStackIcon,
  CheckCircleIcon,
  MinusIcon,
  InformationCircleIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon
} from '@heroicons/react/24/outline'

interface AddProductFormProps {
  onAddProduct: (newProduct: Omit<Product, 'id'>) => void
  onClose: () => void
  initialData?: Product | null
  mode?: 'add' | 'edit'
}

interface CategoryOption {
  id: string
  name: string
  subcategories: { id: string; name: string }[]
}

const categories: CategoryOption[] = [
  {
    id: 'electronics',
    name: 'Electronics',
    subcategories: [
      { id: 'smartphones', name: 'Smartphones' },
      { id: 'tablets', name: 'Tablets' },
      { id: 'laptops', name: 'Laptops' },
      { id: 'accessories', name: 'Accessories' }
    ]
  },
  {
    id: 'computer-hardware',
    name: 'Computer Hardware',
    subcategories: [
      { id: 'processors', name: 'Processors' },
      { id: 'memory', name: 'Memory' },
      { id: 'storage', name: 'Storage' },
      { id: 'peripherals', name: 'Peripherals' }
    ]
  },
  {
    id: 'automotive',
    name: 'Automotive',
    subcategories: [
      { id: 'parts', name: 'Parts' },
      { id: 'accessories', name: 'Accessories' },
      { id: 'tools', name: 'Tools' },
      { id: 'fluids', name: 'Fluids' }
    ]
  },
  {
    id: 'industrial',
    name: 'Industrial',
    subcategories: [
      { id: 'machinery', name: 'Machinery' },
      { id: 'tools', name: 'Tools' },
      { id: 'safety', name: 'Safety Equipment' },
      { id: 'materials', name: 'Materials' }
    ]
  }
]

// Default markup percentages for customer groups
const defaultMarkups: { [groupId: string]: number } = {
  'platinum': 0.15, // 15% markup
  'gold': 0.25,     // 25% markup
  'silver': 0.35,   // 35% markup
  'bronze': 0.45,   // 45% markup
  'standard': 0.55  // 55% markup
}

export default function AddProductForm({ onAddProduct, onClose, initialData, mode = 'add' }: AddProductFormProps) {
  // Form state
  const [activeSection, setActiveSection] = useState<'basic' | 'pricing' | 'inventory'>('basic')
  
  // Basic Information
  const [productName, setProductName] = useState('')
  const [category, setCategory] = useState('')
  const [subcategory, setSubcategory] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [fullDescription, setFullDescription] = useState('')
  const [keyFeatures, setKeyFeatures] = useState<string[]>([''])
  
  // Pricing
  const [baseCost, setBaseCost] = useState('')
  const [tieredPricing, setTieredPricing] = useState<{ [groupId: string]: string }>({})
  
  // Inventory
  const [sku, setSku] = useState('')
  const [stockQuantity, setStockQuantity] = useState('')
  const [moq, setMoq] = useState('')
  
  // Images
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  // Initialize form with existing product data for edit mode
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setProductName(initialData.name)
      setCategory(initialData.category)
      setSubcategory(initialData.subcategory || '')
      setShortDescription(initialData.shortDescription)
      setFullDescription(initialData.fullDescription)
      setKeyFeatures(initialData.keyFeatures.length > 0 ? initialData.keyFeatures : [''])
      setBaseCost(initialData.baseCost.toString())
      setSku(initialData.sku)
      setStockQuantity(initialData.stockQuantity.toString())
      setMoq(initialData.moq.toString())
      setImagePreview(initialData.image)
      
      // Initialize tiered pricing
      if (initialData.tieredPricing) {
        const pricingStrings: { [groupId: string]: string } = {}
        Object.entries(initialData.tieredPricing).forEach(([groupId, price]) => {
          pricingStrings[groupId] = price.toString()
        })
        setTieredPricing(pricingStrings)
      }
    }
  }, [mode, initialData])

  const selectedCategoryData = categories.find(cat => cat.id === category)
  const subcategoryOptions = selectedCategoryData?.subcategories || []

  // Calculate suggested prices based on base cost and default markups
  const calculateSuggestedPrice = (groupId: string): number => {
    const cost = parseFloat(baseCost)
    if (isNaN(cost) || cost <= 0) return 0
    const markup = defaultMarkups[groupId] || 0.5
    return cost * (1 + markup)
  }

  // Handle category change and reset subcategory
  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory)
    setSubcategory('')
  }

  // Handle key features
  const addKeyFeature = () => {
    setKeyFeatures([...keyFeatures, ''])
  }

  const removeKeyFeature = (index: number) => {
    setKeyFeatures(keyFeatures.filter((_, i) => i !== index))
  }

  const updateKeyFeature = (index: number, value: string) => {
    const updated = [...keyFeatures]
    updated[index] = value
    setKeyFeatures(updated)
  }

  // Handle image upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImage(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  // Handle pricing input
  const handlePricingChange = (groupId: string, value: string) => {
    setTieredPricing({
      ...tieredPricing,
      [groupId]: value
    })
  }

  // Form validation
  const isBasicValid = productName && category && shortDescription && fullDescription
  const isPricingValid = baseCost && parseFloat(baseCost) > 0
  const isInventoryValid = sku && stockQuantity && moq

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!isBasicValid || !isPricingValid || !isInventoryValid) {
      alert('Please fill in all required fields')
      return
    }

    // Build tiered pricing object with calculated fallbacks
    const finalTieredPricing: { [groupId: string]: number } = {}
    customerGroups.forEach(group => {
      const customPrice = tieredPricing[group.id]
      if (customPrice && !isNaN(parseFloat(customPrice))) {
        finalTieredPricing[group.id] = parseFloat(customPrice)
      } else {
        finalTieredPricing[group.id] = calculateSuggestedPrice(group.id)
      }
    })

    const newProduct: Omit<Product, 'id'> = {
      name: productName,
      shortDescription,
      fullDescription,
      keyFeatures: keyFeatures.filter(feature => feature.trim() !== ''),
      sku,
      category,
      subcategory: subcategory || undefined,
      baseCost: parseFloat(baseCost),
      basePrice: Math.max(...Object.values(finalTieredPricing)), // Highest price as base
      tieredPricing: finalTieredPricing,
      stockQuantity: parseInt(stockQuantity, 10),
      moq: parseInt(moq, 10),
      description: shortDescription, // For backward compatibility
      image: imagePreview || '/placeholder-product.jpg',
      inStock: parseInt(stockQuantity, 10) > 0,
      visibleToGroups: ['platinum', 'gold', 'silver', 'bronze', 'standard'], // Default to all groups
      status: 'active', // Default status
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    onAddProduct(newProduct)
    onClose()
  }

  const sections = [
    { id: 'basic', name: 'Basic Information', icon: DocumentTextIcon, valid: isBasicValid },
    { id: 'pricing', name: 'Pricing Matrix', icon: CurrencyDollarIcon, valid: isPricingValid },
    { id: 'inventory', name: 'Inventory', icon: InboxStackIcon, valid: isInventoryValid }
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {mode === 'edit' ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Section Navigation */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id as any)}
              className={`
                flex items-center px-6 py-4 text-sm font-medium border-b-2 
                ${activeSection === section.id
                  ? 'border-green-500 text-green-600 bg-white'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }
              `}
            >
              <section.icon className="h-5 w-5 mr-2" />
              {section.name}
              {section.valid && (
                <CheckCircleIcon className="h-4 w-4 ml-2 text-green-500" />
              )}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="h-[calc(90vh-180px)] overflow-y-auto">
          <div className="p-6">
            {/* Basic Information Section */}
            {activeSection === 'basic' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Product Name */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Enter product name"
                      required
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Subcategory */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subcategory
                    </label>
                    <select
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      disabled={!category}
                    >
                      <option value="">Select Subcategory</option>
                      {subcategoryOptions.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Short Description */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Short Description * 
                      <span className="text-xs text-gray-500">
                        (~150 characters, {shortDescription.length}/150)
                      </span>
                    </label>
                    <textarea
                      value={shortDescription}
                      onChange={(e) => setShortDescription(e.target.value)}
                      maxLength={150}
                      rows={2}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Brief product description for listings"
                      required
                    />
                  </div>

                  {/* Full Description */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Description *
                    </label>
                    <textarea
                      value={fullDescription}
                      onChange={(e) => setFullDescription(e.target.value)}
                      rows={4}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Detailed product description with formatting, features, specifications..."
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Tip: Use line breaks, bullets (•), and formatting to make this readable
                    </p>
                  </div>

                  {/* Key Features */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Key Features / Bullet Points
                    </label>
                    <div className="space-y-2">
                      {keyFeatures.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={feature}
                            onChange={(e) => updateKeyFeature(index, e.target.value)}
                            className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            placeholder="Enter key feature or benefit"
                          />
                          {keyFeatures.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeKeyFeature(index)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <MinusIcon className="h-5 w-5" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addKeyFeature}
                        className="flex items-center text-green-600 hover:text-green-700 text-sm"
                      >
                        <PlusIcon className="h-4 w-4 mr-1" />
                        Add Another Feature
                      </button>
                    </div>
                  </div>

                  {/* Product Image */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product Image
                    </label>
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        />
                      </div>
                      {imagePreview && (
                        <div className="w-16 h-16 border border-gray-300 rounded-lg overflow-hidden">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pricing Section */}
            {activeSection === 'pricing' && (
              <div className="space-y-6">
                {/* Base Cost */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <InformationCircleIcon className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-medium text-yellow-800">Base Cost Information</h3>
                      <p className="text-sm text-yellow-700 mt-1">
                        Enter your product cost. Pricing for customer groups will be calculated automatically based on default markups, but you can override any price manually.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Base Cost * <span className="text-xs text-gray-500">(Your cost for this product)</span>
                    </label>
                    <div className="relative">
                      <CurrencyDollarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={baseCost}
                        onChange={(e) => setBaseCost(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Tiered Pricing Matrix */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Group Pricing Matrix</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full border border-gray-200 rounded-lg">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Customer Group</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Default Markup</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Suggested Price</th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Custom Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {customerGroups.map((group) => {
                          const markup = defaultMarkups[group.id] || 0.5
                          const suggestedPrice = calculateSuggestedPrice(group.id)
                          const hasCustomPrice = tieredPricing[group.id] && !isNaN(parseFloat(tieredPricing[group.id]))
                          
                          return (
                            <tr key={group.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <div className="flex items-center space-x-2">
                                  <div
                                    className="w-3 h-3 rounded-full"
                                    style={{ backgroundColor: group.color }}
                                  />
                                  <span className="font-medium text-gray-900">{group.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {(markup * 100).toFixed(0)}%
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {suggestedPrice > 0 ? `$${suggestedPrice.toFixed(2)}` : '-'}
                              </td>
                              <td className="px-4 py-3">
                                <div className="relative">
                                  <CurrencyDollarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={tieredPricing[group.id] || ''}
                                    onChange={(e) => handlePricingChange(group.id, e.target.value)}
                                    className={`
                                      w-full pl-8 pr-3 py-2 border rounded-lg text-sm
                                      ${hasCustomPrice 
                                        ? 'border-green-300 bg-green-50 focus:ring-green-500 focus:border-green-500' 
                                        : 'border-gray-300 focus:ring-gray-500 focus:border-gray-500'
                                      }
                                    `}
                                    placeholder={suggestedPrice > 0 ? suggestedPrice.toFixed(2) : 'Auto'}
                                  />
                                </div>
                                {!hasCustomPrice && suggestedPrice > 0 && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    Will use suggested price: ${suggestedPrice.toFixed(2)}
                                  </p>
                                )}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-sm text-gray-600 mt-3">
                    <strong>Note:</strong> Leave custom price empty to use the calculated price based on base cost and default markup. 
                    Custom prices will override the automatic calculation.
                  </p>
                </div>
              </div>
            )}

            {/* Inventory Section */}
            {activeSection === 'inventory' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* SKU */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SKU (Stock Keeping Unit) *
                    </label>
                    <div className="relative">
                      <HashtagIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        value={sku}
                        onChange={(e) => setSku(e.target.value.toUpperCase())}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        placeholder="PROD-001"
                        required
                      />
                    </div>
                  </div>

                  {/* Stock Quantity */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Initial Stock Quantity * 
                      <span className="text-xs text-gray-500">(Synced to ERP)</span>
                    </label>
                    <div className="relative">
                      <InboxStackIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="number"
                        min="0"
                        value={stockQuantity}
                        onChange={(e) => setStockQuantity(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        placeholder="0"
                        required
                      />
                    </div>
                  </div>

                  {/* MOQ */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Minimum Order Quantity (MOQ) *
                    </label>
                    <div className="relative">
                      <CubeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="number"
                        min="1"
                        value={moq}
                        onChange={(e) => setMoq(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        placeholder="1"
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Minimum quantity that must be ordered by customers
                    </p>
                  </div>

                  {/* Stock Status */}
                  <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${parseInt(stockQuantity) > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                      <span className="text-sm font-medium">
                        {parseInt(stockQuantity) > 0 ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    {parseInt(stockQuantity) > 0 && (
                      <span className="text-sm text-gray-600">
                        {stockQuantity} units available
                      </span>
                    )}
                  </div>
                </div>

                {/* ERP Integration Notice */}
                <div className="bg-green-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <InformationCircleIcon className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-medium text-green-800">ERP Integration</h3>
                      <p className="text-sm text-green-700 mt-1">
                        Stock quantities are automatically synchronized with your ERP system. 
                        Changes made here will be reflected in your inventory management system within 5 minutes.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Section {sections.findIndex(s => s.id === activeSection) + 1} of {sections.length}
              </div>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                {activeSection !== 'inventory' ? (
                  <button
                    type="button"
                    onClick={() => {
                      const currentIndex = sections.findIndex(s => s.id === activeSection)
                      if (currentIndex < sections.length - 1) {
                        setActiveSection(sections[currentIndex + 1].id as any)
                      }
                    }}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Next Section
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!isBasicValid || !isPricingValid || !isInventoryValid}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {mode === 'edit' ? 'Update Product' : 'Add Product'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

