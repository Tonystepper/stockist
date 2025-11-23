'use client'

import { useState, useEffect, useCallback } from 'react'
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
  ClipboardDocumentListIcon,
  PhotoIcon,
  VideoCameraIcon,
  DocumentArrowDownIcon,
  EyeIcon,
  ChevronUpDownIcon,
  TrashIcon
} from '@heroicons/react/24/outline'

interface AddProductFormProps {
  onAddProduct: (newProduct: Omit<Product, 'id'>) => void
  onClose: () => void
  initialData?: Product | null
  mode?: 'add' | 'edit'
}

interface CategoryOption {
  id: string | number
  name: string
}

interface UploadedFile {
  id: string
  file: File
  name: string
  type: string
  url: string
}

// Default markup percentages for automatic pricing calculation
const defaultMarkups: { [key: string]: number } = {
  'platinum': 0.15, // 15% markup
  'gold': 0.25,     // 25% markup
  'silver': 0.35,   // 35% markup
  'bronze': 0.45,   // 45% markup
  'standard': 0.55  // 55% markup
}

export default function AddProductFormEnhanced({ onAddProduct, onClose, initialData, mode = 'add' }: AddProductFormProps) {
  // Form sections
  const [activeSection, setActiveSection] = useState<'basic' | 'pricing' | 'media' | 'visibility' | 'settings'>('basic')
  
  // Categories state
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  
  // Basic Information
  const [productName, setProductName] = useState('')
  const [category, setCategory] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [fullDescription, setFullDescription] = useState('')
  const [keyFeatures, setKeyFeatures] = useState<string[]>([''])
  
  // Pricing
  const [baseCost, setBaseCost] = useState('')
  const [tieredPricing, setTieredPricing] = useState<{ [groupId: string]: string }>({})
  const [moq, setMoq] = useState('1')
  
  // Media & Assets
  const [images, setImages] = useState<UploadedFile[]>([])
  const [videoUrl, setVideoUrl] = useState('')
  const [downloadableAssets, setDownloadableAssets] = useState<UploadedFile[]>([])
  
  // Visibility & Groups
  const [visibleToGroups, setVisibleToGroups] = useState<string[]>([])
  
  // Settings
  const [status, setStatus] = useState<'active' | 'inactive' | 'draft'>('draft')
  
  // Validation state
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Initialize form with existing product data for edit mode
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setProductName(initialData.name)
      setCategory(initialData.category)
      setShortDescription(initialData.shortDescription)
      setFullDescription(initialData.fullDescription)
      setKeyFeatures(initialData.keyFeatures?.length > 0 ? initialData.keyFeatures : [''])
      setBaseCost(initialData.baseCost?.toString() || '')
      setMoq(initialData.moq?.toString() || '')
      setVideoUrl(initialData.videoUrl || '')
      setVisibleToGroups(initialData.visibleToGroups || [])
      setStatus(initialData.status || 'draft')
      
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

  // Fetch categories from API
  const fetchCategories = useCallback(async () => {
    try {
      setCategoriesLoading(true)
      const response = await fetch('/api/categories')
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.categories) {
          // Transform the categories to the expected format
          const transformedCategories = data.categories.map((cat: any) => ({
            id: cat.id.toString(), // Convert to string for consistency
            name: cat.name
          }))
          setCategories(transformedCategories)
        } else {
          throw new Error('Invalid API response format')
        }
      } else {
        throw new Error('Failed to fetch categories')
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
      // Fallback to default categories if API fails
      setCategories([
        { id: 'electronics', name: 'Electronics' },
        { id: 'computer-hardware', name: 'Computer Hardware' },
        { id: 'accessories', name: 'Accessories' }
      ])
    } finally {
      setCategoriesLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [])

  // Calculate suggested prices based on base cost and default markups
  const calculateSuggestedPrice = (groupId: string): number => {
    const cost = parseFloat(baseCost)
    if (isNaN(cost) || cost <= 0) return 0
    const markup = defaultMarkups[groupId] || 0.5
    return cost * (1 + markup)
  }

  // Handle pricing input changes
  const handlePricingChange = (groupId: string, value: string) => {
    setTieredPricing(prev => ({
      ...prev,
      [groupId]: value
    }))
  }

  // Add/remove key features
  const addKeyFeature = () => {
    setKeyFeatures([...keyFeatures, ''])
  }

  const removeKeyFeature = (index: number) => {
    if (keyFeatures.length > 1) {
      setKeyFeatures(keyFeatures.filter((_, i) => i !== index))
    }
  }

  const updateKeyFeature = (index: number, value: string) => {
    const updated = [...keyFeatures]
    updated[index] = value
    setKeyFeatures(updated)
  }

  // Handle file uploads
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      Array.from(files).forEach(file => {
        const id = Date.now().toString() + Math.random().toString(36).substr(2, 9)
        
        // Convert to base64 for storage
        const reader = new FileReader()
        reader.onload = (e) => {
          const url = e.target?.result as string
          setImages(prev => [...prev, { id, file, name: file.name, type: file.type, url }])
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const handleAssetUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      Array.from(files).forEach(file => {
        const id = Date.now().toString() + Math.random().toString(36).substr(2, 9)
        const url = URL.createObjectURL(file)
        const type = file.type.includes('pdf') ? 'pdf' : 
                    file.type.includes('doc') ? 'doc' : 
                    file.type.includes('image') ? 'image' : 'other'
        setDownloadableAssets(prev => [...prev, { id, file, name: file.name, type, url }])
      })
    }
  }

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id))
  }

  const removeAsset = (id: string) => {
    setDownloadableAssets(prev => prev.filter(asset => asset.id !== id))
  }

  // Handle customer group visibility
  const toggleGroupVisibility = (groupId: string) => {
    setVisibleToGroups(prev => 
      prev.includes(groupId) 
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    )
  }

  // Form validation
  const validateForm = (): boolean => {
    console.log('🔍 Validating form with data:', {
      productName: productName.trim(),
      category,
      shortDescription: shortDescription.trim(),
      baseCost,
      visibleToGroups,
    })

    const newErrors: { [key: string]: string } = {}

    if (!productName.trim()) newErrors.productName = 'Product name is required'
    if (!category) newErrors.category = 'Category is required'
    if (!shortDescription.trim()) newErrors.shortDescription = 'Short description is required'
    if (shortDescription.length > 150) newErrors.shortDescription = 'Short description must be 150 characters or less'
    if (!baseCost || parseFloat(baseCost) <= 0) newErrors.baseCost = 'Valid base cost is required'
    if (visibleToGroups.length === 0) newErrors.visibleToGroups = 'At least one customer group must be selected'

    console.log('❌ Validation errors found:', newErrors)
    setErrors(newErrors)
    const isValid = Object.keys(newErrors).length === 0
    console.log('✅ Form is valid:', isValid)
    
    // Show validation errors to user if any
    if (!isValid) {
      const errorMessages = Object.values(newErrors).join('\n')
      alert(`Please fix the following errors:\n\n${errorMessages}`)
    }
    
    return isValid
  }

  // Handle form submission
  const handleSubmit = async (saveAs: 'active' | 'draft' = 'active') => {
    console.log('🚀 Form submission started with saveAs:', saveAs)
    setIsSubmitting(true)
    
    // For draft, only validate required fields
    const isValid = saveAs === 'draft' || validateForm()
    
    if (!isValid && saveAs === 'active') {
      console.log('❌ Form validation failed, stopping submission')
      setIsSubmitting(false)
      return
    }

    console.log('✅ Validation passed, preparing product data')

    try {
      // Prepare tiered pricing data
      const finalTieredPricing: { [groupId: string]: number } = {}
      customerGroups.forEach(group => {
        const customPrice = tieredPricing[group.id]
        if (customPrice && parseFloat(customPrice) > 0) {
          finalTieredPricing[group.id] = parseFloat(customPrice)
        } else {
          finalTieredPricing[group.id] = calculateSuggestedPrice(group.id)
        }
      })

      const productData: Omit<Product, 'id'> = {
        name: productName,
        description: shortDescription, // For backward compatibility
        shortDescription,
        fullDescription,
        keyFeatures: keyFeatures.filter(feature => feature.trim() !== ''),
        category,
        image: images[0]?.url || '/api/placeholder/400/300',
        images: images.map((img, index) => ({
          url: img.url,
          alt: `${productName} - Image ${index + 1}`,
          isPrimary: index === 0
        })),
        imageOrder: images.map((_, index) => index),
        videoUrl: videoUrl || undefined,
        downloadableAssets: downloadableAssets.map(asset => ({
          id: asset.id,
          name: asset.name,
          url: asset.url,
          type: asset.type as 'pdf' | 'doc' | 'image' | 'other'
        })),
        basePrice: finalTieredPricing[customerGroups[0]?.id] || parseFloat(baseCost) * 1.5,
        baseCost: parseFloat(baseCost),
        tieredPricing: finalTieredPricing,
        moq: parseInt(moq) || 1,
        visibleToGroups,
        status: saveAs,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      console.log('📦 Product data prepared:', productData)
      
      let response, result
      
      if (mode === 'edit' && initialData) {
        // Update existing product
        console.log(`🔄 Updating existing product with ID: ${initialData.id}`)
        response = await fetch(`/api/products/${initialData.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(productData),
        })
      } else {
        // Create new product
        console.log('🌐 Creating new product via API')
        response = await fetch('/api/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(productData),
        })
      }

      result = await response.json()

      if (result.success) {
        console.log(`✅ Product ${mode === 'edit' ? 'updated' : 'created'} successfully:`, result.product)
        console.log('📍 Data source:', result.source)
        
        // Also call the parent callback for immediate UI update
        const productWithId: Product = {
          ...productData,
          id: result.product.id
        }
        
        console.log('🔗 Calling onAddProduct callback for UI update')
        onAddProduct(productWithId)
        console.log('✅ onAddProduct callback completed')
        
        // Show success message with source info
        const sourceMessage = result.source === 'database' ? 'in database' : 
                             result.source === 'memory' ? 'in memory store' : 'successfully'
        const actionMessage = mode === 'edit' ? 'updated' : 'added'
        alert(`Product "${productData.name}" ${actionMessage} ${sourceMessage}!`)
        
        // Close the form
        onClose()
        
      } else {
        console.error(`❌ API returned error:`, result.error)
        alert(`Error ${mode === 'edit' ? 'updating' : 'creating'} product: ${result.error}`)
      }

    } catch (error) {
      console.error('❌ Error submitting product:', error)
      alert(`Error creating product: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsSubmitting(false)
      console.log('🏁 Form submission finished')
    }
  }

  const sections = [
    { id: 'basic', name: 'Basic Info', icon: InformationCircleIcon },
    { id: 'pricing', name: 'Pricing', icon: CurrencyDollarIcon },
    { id: 'media', name: 'Media & Assets', icon: PhotoIcon },
    { id: 'visibility', name: 'Visibility', icon: EyeIcon },
    { id: 'settings', name: 'Settings', icon: TagIcon },
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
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
        <div className="flex border-b border-gray-200 bg-gray-50 flex-shrink-0">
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
            </button>
          ))}
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Basic Information Section */}
            {activeSection === 'basic' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Product Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                        errors.productName ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter product name"
                    />
                    {errors.productName && <p className="text-red-500 text-sm mt-1">{errors.productName}</p>}
                  </div>

                </div>

                {/* Category & Subcategory */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Category <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={fetchCategories}
                        disabled={categoriesLoading}
                        className="inline-flex items-center px-2 py-1 text-xs font-medium text-green-600 bg-green-50 border border-green-200 rounded hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Refresh categories list"
                      >
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Refresh
                      </button>
                    </div>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      disabled={categoriesLoading}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                        errors.category ? 'border-red-300' : 'border-gray-300'
                      } ${categoriesLoading ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="">
                        {categoriesLoading ? 'Loading categories...' : 'Select a category'}
                      </option>
                      {!categoriesLoading && categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
                  </div>
                </div>

                {/* Short Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Short Description <span className="text-red-500">*</span>
                    <span className="text-gray-500 text-xs ml-2">({shortDescription.length}/150)</span>
                  </label>
                  <textarea
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    maxLength={150}
                    rows={3}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                      errors.shortDescription ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Brief product description (max 150 characters)"
                  />
                  {errors.shortDescription && <p className="text-red-500 text-sm mt-1">{errors.shortDescription}</p>}
                </div>

                {/* Full Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Description
                  </label>
                  <textarea
                    value={fullDescription}
                    onChange={(e) => setFullDescription(e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Detailed product description with formatting, bullets, etc."
                  />
                  <p className="text-gray-500 text-xs mt-1">Rich text editor would be implemented here in production</p>
                </div>

                {/* Key Features */}
                <div>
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
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          placeholder={`Key feature ${index + 1}`}
                        />
                        <button
                          type="button"
                          onClick={() => removeKeyFeature(index)}
                          disabled={keyFeatures.length === 1}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <MinusIcon className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addKeyFeature}
                      className="flex items-center space-x-2 px-3 py-2 text-green-600 hover:bg-green-50 rounded-lg"
                    >
                      <PlusIcon className="h-4 w-4" />
                      <span>Add Feature</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Pricing Section */}
            {activeSection === 'pricing' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Base Cost */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Base Cost <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        value={baseCost}
                        onChange={(e) => setBaseCost(e.target.value)}
                        step="0.01"
                        min="0"
                        className={`w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                          errors.baseCost ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="0.00"
                      />
                    </div>
                    {errors.baseCost && <p className="text-red-500 text-sm mt-1">{errors.baseCost}</p>}
                  </div>

                  {/* MOQ */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Minimum Order Quantity (MOQ)
                    </label>
                    <input
                      type="number"
                      value={moq}
                      onChange={(e) => setMoq(e.target.value)}
                      min="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="1"
                    />
                  </div>
                </div>

                {/* Tiered Pricing Matrix */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">
                    Tiered Pricing Matrix
                  </label>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Customer Group
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Custom Price
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Suggested Price
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {customerGroups.map((group) => {
                          const suggestedPrice = calculateSuggestedPrice(group.id)
                          const customPrice = tieredPricing[group.id]
                          
                          return (
                            <tr key={group.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div
                                    className="w-3 h-3 rounded-full mr-3"
                                    style={{ backgroundColor: group.color }}
                                  />
                                  <span className="text-sm font-medium text-gray-900">
                                    {group.name}
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="relative">
                                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                                  <input
                                    type="number"
                                    value={customPrice || ''}
                                    onChange={(e) => handlePricingChange(group.id, e.target.value)}
                                    step="0.01"
                                    min="0"
                                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    placeholder="Auto-calculate"
                                  />
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                ${suggestedPrice.toFixed(2)}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-gray-500 text-xs mt-2">
                    Leave custom price empty to use suggested price based on base cost and group markup.
                  </p>
                </div>
              </div>
            )}

            {/* Media & Assets Section */}
            {activeSection === 'media' && (
              <div className="space-y-6">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Images
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-4">
                      <label htmlFor="image-upload" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          Drag and drop images here, or click to browse
                        </span>
                        <input
                          id="image-upload"
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  
                  {/* Image Preview Grid */}
                  {images.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                      {images.map((image, index) => (
                        <div key={image.id} className="relative group">
                          <img
                            src={image.url}
                            alt={`Product image ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg border border-gray-200"
                          />
                          <button
                            onClick={() => removeImage(image.id)}
                            className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                          <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                            #{index + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Video URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Video URL
                  </label>
                  <div className="relative">
                    <VideoCameraIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                    />
                  </div>
                </div>

                {/* Downloadable Assets */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Downloadable Assets
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <DocumentArrowDownIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-4">
                      <label htmlFor="asset-upload" className="cursor-pointer">
                        <span className="mt-2 block text-sm font-medium text-gray-900">
                          Upload PDFs, manuals, spec sheets, etc.
                        </span>
                        <input
                          id="asset-upload"
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
                          onChange={handleAssetUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  
                  {/* Assets List */}
                  {downloadableAssets.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {downloadableAssets.map((asset) => (
                        <div key={asset.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                            <span className="text-sm font-medium text-gray-900">{asset.name}</span>
                            <span className="text-xs text-gray-500 uppercase">{asset.type}</span>
                          </div>
                          <button
                            onClick={() => removeAsset(asset.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Visibility Section */}
            {activeSection === 'visibility' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">
                    Customer Group Visibility <span className="text-red-500">*</span>
                  </label>
                  <p className="text-sm text-gray-600 mb-4">
                    Select which customer groups can see and purchase this product.
                  </p>
                  
                  <div className="space-y-3">
                    {customerGroups.map((group) => (
                      <label key={group.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={visibleToGroups.includes(group.id)}
                          onChange={() => toggleGroupVisibility(group.id)}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <div className="flex items-center space-x-3">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: group.color }}
                          />
                          <div>
                            <span className="text-sm font-medium text-gray-900">{group.name}</span>
                            <p className="text-xs text-gray-500">{group.description}</p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                  
                  {errors.visibleToGroups && (
                    <p className="text-red-500 text-sm mt-2">{errors.visibleToGroups}</p>
                  )}
                </div>
              </div>
            )}

            {/* Settings Section */}
            {activeSection === 'settings' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as 'active' | 'inactive' | 'draft')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    >
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          
          <div className="flex space-x-3">
            <button
              onClick={() => handleSubmit('draft')}
              disabled={isSubmitting}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Save as Draft
            </button>
            <button
              onClick={() => {
                console.log('🔘 Add Product button clicked!')
                handleSubmit('active')
              }}
              disabled={isSubmitting}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : mode === 'edit' ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

