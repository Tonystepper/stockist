// Types for customer groups and pricing
export interface CustomerGroup {
  id: string
  name: string
  description: string
  color: string
  priority: number // Higher number = higher priority
  createdAt: string
  updatedAt: string
}

export interface PricingTier {
  minQuantity: number
  maxQuantity: number | null // null means unlimited
  price: number
}

export interface ProductPricing {
  productId: string
  customerGroupId: string
  tiers: PricingTier[]
  lastUpdated: string
}

export interface ProductVisibility {
  productId: string
  visibleToGroups: string[] // Array of customer group IDs that can see this product
  hiddenFromGroups: string[] // Array of customer group IDs that cannot see this product
  isGloballyVisible: boolean // If true, visible to all groups unless explicitly hidden
  lastUpdated: string
}

export interface Distributor {
  id: string
  name: string
  email: string
  company: string
  customerGroupId: string
  isActive: boolean
  createdAt: string
  lastLogin?: string
}

export interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'distributor'
  distributorId?: string
}

export interface Product {
  id: number
  name: string
  description: string
  shortDescription: string
  fullDescription: string
  keyFeatures: string[]
  category: string
  image: string
  images?: Array<{
    url: string
    alt: string
    isPrimary?: boolean
  }> // Multiple images support
  imageOrder?: number[] // Order of image display
  videoUrl?: string // YouTube/Vimeo video URL
  downloadableAssets?: {
    id: string
    name: string
    url: string
    type: 'pdf' | 'doc' | 'image' | 'other'
  }[]
  basePrice: number
  baseCost: number
  tieredPricing?: { [customerGroupId: string]: number } // Custom pricing per customer group
  moq: number // Minimum Order Quantity
  weight?: number
  dimensions?: {
    length: number
    width: number
    height: number
  }
  visibleToGroups: string[] // Customer group IDs that can see this product
  status: 'active' | 'inactive' | 'draft' // Product status
  createdAt: string
  updatedAt: string
}

// System Settings for global MOQ
export interface SystemSettings {
  id: string
  cartWideMinimumOrderValue: number // Cart-level MOQ in currency
  defaultCurrency: string
  shippingSettings: {
    freeShippingThreshold: number
    expeditedShippingThreshold: number
  }
  businessHours: {
    start: string
    end: string
    timezone: string
  }
  supportContact: {
    email: string
    phone: string
  }
}

// MOQ Validation Types
export interface MOQValidationResult {
  isValid: boolean
  errors: MOQError[]
  cartLevelMOQ: {
    required: number
    current: number
    shortfall: number
    isMetByValue: boolean
  }
}

export interface MOQError {
  type: 'product' | 'cart'
  productId?: string
  productName?: string
  requiredQuantity?: number
  currentQuantity?: number
  requiredValue?: number
  currentValue?: number
  message: string
}

// New interfaces for advanced features
export interface CartItem {
  id: number
  productId: number
  productName: string
  quantity: number
  price: number
  image: string
}

export interface Order {
  id: string
  distributorId: string
  items: CartItem[]
  total: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  orderDate: string
  shippingAddress: string
  notes?: string
  estimatedDelivery?: string
  trackingNumber?: string
  lastStatusUpdate?: string
  paymentMethod?: string
  discountAmount?: number
}

export interface ShoppingList {
  id: string
  name: string
  distributorId: string
  items: CartItem[]
  createdAt: string
  updatedAt: string
  description?: string
}

export interface BulkOrderItem {
  productId: string
  quantity: number
  notes?: string
}

export interface BulkOrderValidationError {
  row: number
  productId: string
  error: string
  severity: 'error' | 'warning'
}

// User Management & Security Types
export interface UserRole {
  id: string
  name: string
  permissions: Permission[]
  description: string
}

export interface Permission {
  id: string
  name: string
  description: string
  category: 'products' | 'orders' | 'users' | 'company'
}

export interface CompanyUser {
  id: string
  email: string
  name: string
  roleId: string
  distributorId: string
  isActive: boolean
  createdAt: string
  lastLogin?: string
  invitedBy: string
  inviteStatus: 'pending' | 'accepted' | 'expired'
}

export interface CompanyProfile {
  id: string
  distributorId: string
  legalName: string
  tradeName?: string
  taxId: string
  website?: string
  industry: string
  yearEstablished?: number
  employeeCount?: string
  description?: string
  primaryContact: {
    name: string
    title: string
    phone: string
    email: string
  }
  mailingAddress: Address
  billingAddress: Address
  businessHours: {
    timezone: string
    weekdays: string
    weekends?: string
  }
}

export interface Address {
  id: string
  type: 'mailing' | 'billing' | 'shipping'
  name: string
  company?: string
  address1: string
  address2?: string
  city: string
  state: string
  postalCode: string
  country: string
  phone?: string
  isDefault: boolean
  instructions?: string
}

export interface PasswordChangeRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface UserInvitation {
  id: string
  email: string
  roleId: string
  distributorId: string
  invitedBy: string
  invitedAt: string
  expiresAt: string
  token: string
  status: 'pending' | 'accepted' | 'expired' | 'cancelled'
}

// Saved Cart Types
export interface SavedCart {
  id: string
  name: string
  description?: string
  distributorId: string
  userId: string
  items: CartItem[]
  createdAt: string
  updatedAt: string
  isShared: boolean
  shareToken?: string
  shareExpiresAt?: string
  totalValue: number
}

export interface CartShareLink {
  cartId: string
  token: string
  createdBy: string
  createdAt: string
  expiresAt: string
  accessCount: number
  isActive: boolean
}

// Product with pricing and visibility information
export interface ProductWithPricing {
  id: string
  name: string
  basePrice: number
  category: string
  rating: number
  reviews: number
  image: string
  description?: string
  // Pricing specific to customer group
  currentPricing?: PricingTier[]
  customerGroup?: CustomerGroup
  // Visibility controls
  visibility?: ProductVisibility
}