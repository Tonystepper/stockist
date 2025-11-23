// Mock data for customer groups
import { 
  Distributor, 
  ProductPricing, 
  ProductVisibility, 
  Order, 
  ShoppingList, 
  CartItem,
  UserRole,
  Permission,
  CompanyUser,
  CompanyProfile,
  Address,
  UserInvitation,
  SavedCart,
  CartShareLink,
  Product,
  SystemSettings,
  MOQValidationResult,
  MOQError,
} from '@/types/pricing';
import { Announcement as AnnouncementType, CustomerGroup } from '@/types/announcements';
import { Category } from '@/types';
import { SupportTicket } from '@/types/support';

export const customerGroups: CustomerGroup[] = [
  {
    id: 'platinum',
    name: 'Platinum',
    description: 'Premium distributors with highest volume and best pricing',
    color: 'bg-purple-100 text-purple-800',
    priority: 3,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: 'gold',
    name: 'Gold',
    description: 'High-volume distributors with preferred pricing',
    color: 'bg-yellow-100 text-yellow-800',
    priority: 2,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: 'silver',
    name: 'Silver',
    description: 'Standard distributors with regular pricing',
    color: 'bg-gray-100 text-gray-800',
    priority: 1,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
]

export const categories: Category[] = [
  {
    id: 'electronics',
    name: 'Electronics',
    description: 'Consumer electronics and electronic accessories',
    slug: 'electronics',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'computer-hardware',
    name: 'Computer Hardware',
    description: 'Computer components, peripherals, and accessories',
    slug: 'computer-hardware',
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'headphones',
    name: 'Headphones',
    description: 'Audio headphones and earphones',
    slug: 'headphones',
    parentId: 'electronics',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'smart-home',
    name: 'Smart Home',
    description: 'Smart home devices and automation',
    slug: 'smart-home',
    parentId: 'electronics',
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'speakers',
    name: 'Speakers',
    description: 'Audio speakers and sound systems',
    slug: 'speakers',
    parentId: 'electronics',
    isActive: true,
    sortOrder: 3,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'monitors',
    name: 'Monitors',
    description: 'Computer monitors and displays',
    slug: 'monitors',
    parentId: 'computer-hardware',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'mice',
    name: 'Computer Mice',
    description: 'Computer mice and pointing devices',
    slug: 'mice',
    parentId: 'computer-hardware',
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
]

export const distributors: Distributor[] = [
  {
    id: 'dist-001',
    name: 'John Smith',
    email: 'john.smith@techsupply.com',
    company: 'TechSupply Solutions',
    customerGroupId: 'platinum',
    isActive: true,
    createdAt: '2024-01-01',
    lastLogin: '2024-01-15',
  },
  {
    id: 'dist-002',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@electromart.com',
    company: 'ElectroMart Distribution',
    customerGroupId: 'gold',
    isActive: true,
    createdAt: '2024-01-02',
    lastLogin: '2024-01-14',
  },
  {
    id: 'dist-003',
    name: 'Mike Wilson',
    email: 'mike.wilson@gadgetworld.com',
    company: 'GadgetWorld Inc',
    customerGroupId: 'silver',
    isActive: true,
    createdAt: '2024-01-03',
    lastLogin: '2024-01-13',
  },
  {
    id: 'dist-004',
    name: 'Lisa Chen',
    email: 'lisa.chen@digitalplus.com',
    company: 'Digital Plus Solutions',
    customerGroupId: 'gold',
    isActive: true,
    createdAt: '2024-01-04',
    lastLogin: '2024-01-12',
  },
  {
    id: 'dist-005',
    name: 'Robert Davis',
    email: 'robert.davis@techglobal.com',
    company: 'Tech Global Distribution',
    customerGroupId: 'silver',
    isActive: false,
    createdAt: '2024-01-05',
    lastLogin: '2024-01-10',
  },
]

// Product visibility settings - controls which groups can see which products
export const productVisibility: ProductVisibility[] = [
  // Wireless Bluetooth Headphones Pro - Available to all groups
  {
    productId: '1',
    visibleToGroups: ['platinum', 'gold', 'silver'],
    hiddenFromGroups: [],
    isGloballyVisible: true,
    lastUpdated: '2024-01-10',
  },
  // Gaming Mechanical Keyboard RGB - Platinum and Gold only
  {
    productId: '2',
    visibleToGroups: ['platinum', 'gold'],
    hiddenFromGroups: ['silver'],
    isGloballyVisible: false,
    lastUpdated: '2024-01-10',
  },
  // Smartphone Case - All groups
  {
    productId: '3',
    visibleToGroups: ['platinum', 'gold', 'silver'],
    hiddenFromGroups: [],
    isGloballyVisible: true,
    lastUpdated: '2024-01-10',
  },
  // Ultra-wide Monitor - Platinum exclusive
  {
    productId: '4',
    visibleToGroups: ['platinum'],
    hiddenFromGroups: ['gold', 'silver'],
    isGloballyVisible: false,
    lastUpdated: '2024-01-10',
  },
  // Wireless Mouse - Gold and Silver only (hidden from Platinum as they get premium version)
  {
    productId: '5',
    visibleToGroups: ['gold', 'silver'],
    hiddenFromGroups: ['platinum'],
    isGloballyVisible: false,
    lastUpdated: '2024-01-10',
  },
  // Tablet Stand - All groups
  {
    productId: '6',
    visibleToGroups: ['platinum', 'gold', 'silver'],
    hiddenFromGroups: [],
    isGloballyVisible: true,
    lastUpdated: '2024-01-10',
  },
]

// Products with MOQ
export const products: Product[] = [
  {
    id: 1,
    name: 'Professional Wireless Headphones',
    description: 'High-quality wireless headphones with noise cancellation and premium sound quality. Perfect for professional use.',
    shortDescription: 'High-quality wireless headphones with noise cancellation and premium sound quality.',
    fullDescription: 'Premium wireless headphones featuring advanced noise cancellation technology, superior sound quality, and all-day comfort. These headphones are designed for professionals who demand the best audio experience whether in the office, traveling, or working from home.',
    keyFeatures: ['Active noise cancellation', 'Premium sound quality', '30-hour battery life', 'Comfortable fit', 'Professional design'],
    category: 'electronics',
    image: '/api/placeholder/300/300',
    images: [
      { url: '/api/placeholder/300/300', alt: 'Wireless Headphones - Main View', isPrimary: true },
      { url: '/api/placeholder/300/300', alt: 'Wireless Headphones - Side View', isPrimary: false },
      { url: '/api/placeholder/300/300', alt: 'Wireless Headphones - In Use', isPrimary: false }
    ],
    imageOrder: [0, 1, 2],
    videoUrl: 'https://youtube.com/watch?v=sample1',
    downloadableAssets: [
      { id: 'asset1', name: 'Product Manual.pdf', url: '/assets/manual1.pdf', type: 'pdf' },
      { id: 'asset2', name: 'Spec Sheet.pdf', url: '/assets/spec1.pdf', type: 'pdf' }
    ],
    basePrice: 89.99,
    baseCost: 45.00,
    tieredPricing: {
      'platinum': 75.99,
      'gold': 82.99,
      'silver': 89.99,
      'bronze': 94.99,
      'standard': 99.99
    },
    moq: 10, // Minimum 10 units
    weight: 0.5,
    dimensions: { length: 20, width: 18, height: 8 },
    visibleToGroups: ['platinum', 'gold', 'silver', 'bronze', 'standard'],
    status: 'active',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: 2,
    name: 'Smart Home Hub',
    description: 'Central control hub for all your smart home devices. Compatible with major IoT platforms.',
    shortDescription: 'Central control hub for all your smart home devices with IoT platform compatibility.',
    fullDescription: 'Transform your home into a smart home with this central control hub. Compatible with major IoT platforms including Alexa, Google Home, and Apple HomeKit. Control lighting, temperature, security, and more from one convenient location.',
    keyFeatures: ['Multi-platform compatibility', 'Easy setup', 'Voice control support', 'Mobile app control', 'Secure connection'],
    category: 'electronics',
    image: '/api/placeholder/300/300',
    images: [
      { url: '/api/placeholder/300/300', alt: 'Smart Home Hub - Front View', isPrimary: true },
      { url: '/api/placeholder/300/300', alt: 'Smart Home Hub - Connected', isPrimary: false }
    ],
    imageOrder: [0, 1],
    videoUrl: 'https://youtube.com/watch?v=sample2',
    downloadableAssets: [
      { id: 'asset3', name: 'Setup Guide.pdf', url: '/assets/setup2.pdf', type: 'pdf' }
    ],
    basePrice: 159.99,
    baseCost: 80.00,
    tieredPricing: {
      'platinum': 135.99,
      'gold': 149.99,
      'silver': 159.99,
      'bronze': 169.99,
      'standard': 179.99
    },
    moq: 5, // Minimum 5 units
    weight: 0.8,
    dimensions: { length: 15, width: 15, height: 5 },
    visibleToGroups: ['platinum', 'gold', 'silver', 'bronze'],
    status: 'active',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-16T00:00:00Z'
  },
  {
    id: 3,
    name: 'Bluetooth Speaker Set',
    description: 'Portable stereo speakers with deep bass and crystal clear audio. Waterproof design.',
    shortDescription: 'Portable stereo speakers with deep bass and crystal clear audio in waterproof design.',
    fullDescription: 'Experience exceptional audio quality with these portable Bluetooth speakers. Featuring deep bass, crystal clear highs, and a completely waterproof design perfect for outdoor adventures, pool parties, and everyday use.',
    keyFeatures: ['Waterproof IPX7 rating', 'Deep bass response', 'Crystal clear audio', 'Portable design', '12-hour battery life'],
    category: 'electronics',
    image: '/api/placeholder/300/300',
    images: [
      { url: '/api/placeholder/300/300', alt: 'Bluetooth Speaker - Front View', isPrimary: true },
      { url: '/api/placeholder/300/300', alt: 'Bluetooth Speaker - Waterproof', isPrimary: false },
      { url: '/api/placeholder/300/300', alt: 'Bluetooth Speaker - In Use', isPrimary: false }
    ],
    imageOrder: [0, 1, 2],
    downloadableAssets: [
      { id: 'asset4', name: 'User Manual.pdf', url: '/assets/manual3.pdf', type: 'pdf' }
    ],
    basePrice: 129.99,
    baseCost: 60.00,
    tieredPricing: {
      'platinum': 109.99,
      'gold': 119.99,
      'silver': 129.99,
      'bronze': 139.99,
      'standard': 149.99
    },
    moq: 6, // Minimum 6 units
    weight: 1.2,
    dimensions: { length: 25, width: 12, height: 12 },
    visibleToGroups: ['platinum', 'gold', 'silver', 'bronze', 'standard'],
    status: 'active',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-17T00:00:00Z'
  },
  {
    id: 4,
    name: 'Ultra-wide Monitor 34"',
    description: 'Professional ultra-wide monitor with 4K resolution. Ideal for productivity and creative work.',
    shortDescription: 'Professional 34" ultra-wide monitor with 4K resolution for productivity and creative work.',
    fullDescription: 'Boost your productivity with this professional-grade 34" ultra-wide monitor featuring stunning 4K resolution. Perfect for creative professionals, developers, and anyone who needs maximum screen real estate for their work.',
    keyFeatures: ['34" ultra-wide display', '4K resolution', 'Professional color accuracy', 'Multiple connectivity options', 'Adjustable stand'],
    category: 'computer-hardware',
    image: '/api/placeholder/300/300',
    images: [
      { url: '/api/placeholder/300/300', alt: 'Ultra-wide Monitor - Front View', isPrimary: true },
      { url: '/api/placeholder/300/300', alt: 'Ultra-wide Monitor - Side Profile', isPrimary: false }
    ],
    imageOrder: [0, 1],
    videoUrl: 'https://vimeo.com/sample4',
    downloadableAssets: [
      { id: 'asset5', name: 'Monitor Specs.pdf', url: '/assets/specs4.pdf', type: 'pdf' },
      { id: 'asset6', name: 'Calibration Guide.pdf', url: '/assets/calibration4.pdf', type: 'pdf' }
    ],
    basePrice: 599.99,
    baseCost: 300.00,
    tieredPricing: {
      'platinum': 509.99,
      'gold': 549.99,
      'silver': 599.99,
      'bronze': 629.99,
      'standard': 669.99
    },
    moq: 2, // Minimum 2 units (high-value item)
    weight: 8.5,
    dimensions: { length: 85, width: 35, height: 15 },
    visibleToGroups: ['platinum', 'gold', 'silver'],
    status: 'active',
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-18T00:00:00Z'
  },
  {
    id: 5,
    name: 'Wireless Gaming Mouse',
    description: 'High-precision wireless gaming mouse with customizable buttons and RGB lighting.',
    shortDescription: 'High-precision wireless gaming mouse with customizable buttons and RGB lighting.',
    fullDescription: 'Take your gaming to the next level with this high-precision wireless gaming mouse. Features customizable buttons, stunning RGB lighting, and ultra-responsive sensors for competitive gaming performance.',
    keyFeatures: ['High-precision sensor', 'Customizable buttons', 'RGB lighting', 'Wireless connectivity', 'Ergonomic design'],
    category: 'computer-hardware',
    image: '/api/placeholder/300/300',
    images: [
      { url: '/api/placeholder/300/300', alt: 'Gaming Mouse - Top View', isPrimary: true },
      { url: '/api/placeholder/300/300', alt: 'Gaming Mouse - RGB Lighting', isPrimary: false }
    ],
    imageOrder: [0, 1],
    downloadableAssets: [
      { id: 'asset7', name: 'Gaming Setup Guide.pdf', url: '/assets/gaming5.pdf', type: 'pdf' }
    ],
    basePrice: 79.99,
    baseCost: 35.00,
    tieredPricing: {
      'platinum': 67.99,
      'gold': 73.99,
      'silver': 79.99,
      'bronze': 84.99,
      'standard': 89.99
    },
    moq: 12, // Minimum 12 units
    weight: 0.15,
    dimensions: { length: 12, width: 7, height: 4 },
    visibleToGroups: ['platinum', 'gold', 'silver', 'bronze', 'standard'],
    status: 'active',
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-19T00:00:00Z'
  }
]

// System Settings including cart-wide MOQ
export const systemSettings: SystemSettings = {
  id: 'system-001',
  cartWideMinimumOrderValue: 65000.00, // KES 65,000 minimum cart value (equivalent to ~$500)
  defaultCurrency: 'KES',
  shippingSettings: {
    freeShippingThreshold: 130000.00, // KES 130,000 (equivalent to ~$1000)
    expeditedShippingThreshold: 32500.00 // KES 32,500 (equivalent to ~$250)
  },
  businessHours: {
    start: '09:00',
    end: '17:00',
    timezone: 'PST'
  },
  supportContact: {
    email: 'support@wholesalepro.com',
    phone: '+1-555-0123'
  }
}

export const productPricing: ProductPricing[] = [
  // Wireless Bluetooth Headphones Pro (Product ID: 1) - Converted to KES
  {
    productId: '1',
    customerGroupId: 'platinum',
    tiers: [
      { minQuantity: 1, maxQuantity: 49, price: 9879.00 }, // ~75.99 USD * 130
      { minQuantity: 50, maxQuantity: 199, price: 9489.00 }, // ~72.99 USD * 130
      { minQuantity: 200, maxQuantity: null, price: 9099.00 }, // ~69.99 USD * 130
    ],
    lastUpdated: '2024-01-10',
  },
  {
    productId: '1',
    customerGroupId: 'gold',
    tiers: [
      { minQuantity: 1, maxQuantity: 49, price: 10399.00 }, // ~79.99 USD * 130
      { minQuantity: 50, maxQuantity: 199, price: 10009.00 }, // ~76.99 USD * 130
      { minQuantity: 200, maxQuantity: null, price: 73.99 },
    ],
    lastUpdated: '2024-01-10',
  },
  {
    productId: '1',
    customerGroupId: 'silver',
    tiers: [
      { minQuantity: 1, maxQuantity: 49, price: 84.99 },
      { minQuantity: 50, maxQuantity: 199, price: 81.99 },
      { minQuantity: 200, maxQuantity: null, price: 78.99 },
    ],
    lastUpdated: '2024-01-10',
  },
  // Gaming Mechanical Keyboard RGB (Product ID: 2)
  {
    productId: '2',
    customerGroupId: 'platinum',
    tiers: [
      { minQuantity: 1, maxQuantity: 49, price: 109.99 },
      { minQuantity: 50, maxQuantity: 199, price: 104.99 },
      { minQuantity: 200, maxQuantity: null, price: 99.99 },
    ],
    lastUpdated: '2024-01-10',
  },
  {
    productId: '2',
    customerGroupId: 'gold',
    tiers: [
      { minQuantity: 1, maxQuantity: 49, price: 114.99 },
      { minQuantity: 50, maxQuantity: 199, price: 109.99 },
      { minQuantity: 200, maxQuantity: null, price: 104.99 },
    ],
    lastUpdated: '2024-01-10',
  },
  {
    productId: '2',
    customerGroupId: 'silver',
    tiers: [
      { minQuantity: 1, maxQuantity: 49, price: 119.99 },
      { minQuantity: 50, maxQuantity: 199, price: 114.99 },
      { minQuantity: 200, maxQuantity: null, price: 109.99 },
    ],
    lastUpdated: '2024-01-10',
  },
  // Add more products...
]

// Mock current user (distributor) - we'll have multiple test users
export const testUsers = {
  platinum: {
    id: 'user-001',
    email: 'john.smith@techsupply.com',
    name: 'John Smith',
    role: 'distributor' as const,
    distributorId: 'dist-001',
  },
  gold: {
    id: 'user-002',
    email: 'sarah.johnson@electromart.com',
    name: 'Sarah Johnson',
    role: 'distributor' as const,
    distributorId: 'dist-002',
  },
  silver: {
    id: 'user-003',
    email: 'mike.wilson@gadgetworld.com',
    name: 'Mike Wilson',
    role: 'distributor' as const,
    distributorId: 'dist-003',
  },
  admin: {
    id: 'user-admin',
    email: 'admin@company.com',
    name: 'Admin User',
    role: 'admin' as const,
    distributorId: undefined,
  }
}

// Current active user - can be switched for testing
export let currentUser: typeof testUsers[keyof typeof testUsers] = testUsers.platinum

export const switchUser = (userType: keyof typeof testUsers) => {
  currentUser = testUsers[userType]
  return currentUser
}

// Helper functions
export const getCurrentDistributor = (userId: string): Distributor | null => {
  const user = Object.values(testUsers).find(u => u.id === userId)
  if (!user || user.role !== 'distributor' || !user.distributorId) return null
  return distributors.find(d => d.id === user.distributorId) || null
}

export const getCustomerGroup = (groupId: string): CustomerGroup | null => {
  return customerGroups.find(g => g.id === groupId) || null
}

export const getProductPricingForGroup = (productId: string, groupId: string): ProductPricing | null => {
  return productPricing.find(p => p.productId === productId && p.customerGroupId === groupId) || null;
};

export const hasPermission = (userId: string, permission: string): boolean => {
  // This is a mock implementation. A real app would have a robust permission system.
  const user = Object.values(testUsers).find(u => u.id === userId);
  if (!user) return false;

  if (user.role === 'admin') {
    return true; // Admins can do everything
  }

  // Mock permissions for other roles
  const permissions: Record<string, string[]> = {
    distributor: ['company.edit_profile', 'company.manage_addresses', 'users.invite'],
  };

  return permissions[user.role]?.includes(permission) || false;
};

export const validateBulkOrderProduct = (productId: string): { valid: boolean; productName?: string; moq?: number; stock?: number } => {
  const product = products.find(p => p.id.toString() === productId);
  if (product) {
    return { valid: true, productName: product.name, moq: product.moq };
  }
  return { valid: false };
};

let mockShoppingLists: ShoppingList[] = [
  {
    id: 'sl-1',
    name: 'Monthly Restock',
    description: 'Essential items for the start of the month.',
    distributorId: 'dist-001',
    items: [
      { id: 1, productId: 1, productName: 'Wireless Headphones', quantity: 20, price: 89.99, image: '' },
      { id: 2, productId: 2, productName: 'Smart Home Hub', quantity: 10, price: 159.99, image: '' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

export const getShoppingListsForDistributor = (distributorId: string): ShoppingList[] => {
  return mockShoppingLists.filter(list => list.distributorId === distributorId);
};

export const createShoppingList = (name: string, items: CartItem[], distributorId: string, description?: string): ShoppingList => {
  const newList: ShoppingList = {
    id: `sl-${Date.now()}`,
    name,
    description,
    distributorId,
    items,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  mockShoppingLists.push(newList);
  return newList;
};

export const deleteShoppingList = (listId: string): boolean => {
  const initialLength = mockShoppingLists.length;
  mockShoppingLists = mockShoppingLists.filter(list => list.id !== listId);
  return mockShoppingLists.length < initialLength;
};

export const saveCart = (cartItems: CartItem[], name: string): SavedCart => {
  const totalValue = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const savedCart: SavedCart = {
    id: `sc-${Date.now()}`,
    name,
    items: cartItems,
    distributorId: currentUser.distributorId || 'dist-001',
    userId: currentUser.id,
    isShared: false,
    totalValue,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return savedCart;
};

export const generateShareLink = (cartItems: CartItem[]): CartShareLink => {
  const token = Math.random().toString(36).substr(2, 9);
  return {
    cartId: `cart-${Date.now()}`,
    token,
    createdBy: currentUser.id,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    accessCount: 0,
    isActive: true,
  };
};

export const generateCartShareToken = (cartId: string, userId?: string): string => {
  return `share-${cartId}-${Date.now()}`;
};

export const validateCartMOQ = (cartItems: CartItem[]): MOQValidationResult => {
  const errors: MOQError[] = [];
  let isValid = true;
  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  cartItems.forEach(item => {
    const product = products.find(p => p.id === item.productId);
    if (product && item.quantity < product.moq) {
      errors.push({
        type: 'product',
        productId: item.productId.toString(),
        productName: item.productName,
        currentQuantity: item.quantity,
        requiredQuantity: product.moq,
        message: `${item.productName} requires minimum ${product.moq} units`
      });
      isValid = false;
    }
  });

  const cartLevelMOQ = {
    required: systemSettings.cartWideMinimumOrderValue,
    current: cartTotal,
    shortfall: Math.max(0, systemSettings.cartWideMinimumOrderValue - cartTotal),
    isMetByValue: cartTotal >= systemSettings.cartWideMinimumOrderValue,
  };

  if (!cartLevelMOQ.isMetByValue) {
    isValid = false;
  }

  return { isValid, errors, cartLevelMOQ };
};

export const getMOQProgress = (cartItems: CartItem[]) => {
  return cartItems.map(item => {
    const product = products.find(p => p.id === item.productId);
    if (product) {
      return {
        productId: item.productId,
        currentQuantity: item.quantity,
        moq: product.moq,
        progress: Math.min((item.quantity / product.moq) * 100, 100)
      };
    }
    return {
      productId: item.productId,
      currentQuantity: item.quantity,
      moq: 1,
      progress: 100
    };
  });
};

export const getCartMOQProgress = (cartItems: CartItem[]) => {
  const totalValue = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const requiredValue = systemSettings.cartWideMinimumOrderValue;
  const progress = (totalValue / requiredValue) * 100;
  const shortfall = Math.max(requiredValue - totalValue, 0);
  
  return {
    current: totalValue,
    required: requiredValue,
    progress: Math.min(progress, 100),
    isComplete: totalValue >= requiredValue,
    shortfall
  };
};

export const getProduct = (productId: number): Product | undefined => {
  return products.find(p => p.id === productId);
};

export const getCompanyProfile = (distributorId: string): CompanyProfile | null => {
  // Mock company profile data
  return {
    id: 'cp-1',
    distributorId,
    legalName: 'TechSupply Solutions Ltd',
    tradeName: 'TechSupply',
    taxId: 'TX123456789',
    website: 'https://techsupply.com',
    industry: 'Technology Distribution',
    yearEstablished: 2015,
    employeeCount: '10-50',
    description: 'Leading technology distributor in East Africa',
    primaryContact: {
      name: 'John Smith',
      title: 'CEO',
      phone: '+254-700-123456',
      email: 'john@techsupply.com'
    },
    mailingAddress: {
      id: 'addr-1',
      type: 'mailing',
      name: 'TechSupply Solutions',
      address1: '123 Tech Street',
      city: 'Nairobi',
      state: 'Nairobi',
      postalCode: '00100',
      country: 'Kenya',
      isDefault: true
    },
    billingAddress: {
      id: 'addr-2',
      type: 'billing',
      name: 'TechSupply Solutions',
      address1: '123 Tech Street',
      city: 'Nairobi',
      state: 'Nairobi',
      postalCode: '00100',
      country: 'Kenya',
      isDefault: true
    },
    businessHours: {
      timezone: 'Africa/Nairobi',
      weekdays: '8:00 AM - 6:00 PM',
      weekends: '9:00 AM - 2:00 PM'
    }
  };
};

export const getUsersByDistributor = (distributorId: string): CompanyUser[] => {
  return [
    {
      id: 'user-1',
      email: 'john@techsupply.com',
      name: 'John Smith',
      roleId: 'admin',
      distributorId,
      isActive: true,
      createdAt: '2024-01-01',
      lastLogin: '2024-01-15',
      invitedBy: 'system',
      inviteStatus: 'accepted'
    }
  ];
};

export const userRoles = [
  {
    id: 'admin',
    name: 'Admin',
    description: 'Full access to all features',
    permissions: [
      { id: 'manage-products', name: 'Manage Products', description: 'Add, edit, and delete products', category: 'products' as const },
      { id: 'manage-users', name: 'Manage Users', description: 'Manage user accounts and permissions', category: 'users' as const },
      { id: 'view-reports', name: 'View Reports', description: 'Access system reports and analytics', category: 'company' as const }
    ]
  },
  {
    id: 'manager',
    name: 'Manager',
    description: 'Can manage orders and users',
    permissions: [
      { id: 'manage-orders', name: 'Manage Orders', description: 'Process and manage orders', category: 'orders' as const },
      { id: 'manage-users', name: 'Manage Users', description: 'Manage user accounts', category: 'users' as const }
    ]
  },
  {
    id: 'user',
    name: 'User',
    description: 'Basic access to catalog and orders',
    permissions: [
      { id: 'view-catalog', name: 'View Catalog', description: 'Browse product catalog', category: 'products' as const },
      { id: 'place-orders', name: 'Place Orders', description: 'Create and submit orders', category: 'orders' as const }
    ]
  }
];

export const inviteUser = (email: string, roleId: string, distributorId: string, currentUserId?: string): UserInvitation => {
  return {
    id: `inv-${Date.now()}`,
    email,
    roleId,
    distributorId,
    invitedBy: currentUserId || currentUser.id,
    invitedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    token: Math.random().toString(36).substr(2, 20),
    status: 'pending'
  };
};

export const getShippingAddresses = (distributorId: string): Address[] => {
  return [
    {
      id: 'addr-1',
      type: 'shipping',
      name: 'Main Warehouse',
      company: 'TechSupply Solutions',
      address1: '123 Industrial Road',
      city: 'Nairobi',
      state: 'Nairobi',
      postalCode: '00100',
      country: 'Kenya',
      phone: '+254-700-123456',
      isDefault: true,
      instructions: 'Loading dock at the back'
    }
  ];
};

export const changePassword = (userId: string, oldPassword: string, newPassword: string): { success: boolean; error?: string } => {
  // Mock password change - in real app, this would verify old password and update
  if (oldPassword === 'wrongpassword') {
    return { success: false, error: 'Current password is incorrect' };
  }
  return { success: true };
};

// Mock orders data
export const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    distributorId: 'dist-1',
    orderDate: '2024-12-28',
    status: 'pending',
    items: [
      {
        id: 1,
        productId: 1,
        productName: 'Thermal Radiator',
        quantity: 100,
        price: 45.00,
        image: '/api/placeholder/80/80'
      }
    ],
    total: 5370.00,
    shippingAddress: '123 Industrial Road, Nairobi',
    notes: 'Urgent delivery required',
    paymentMethod: 'NET30'
  },
  {
    id: 'ORD-002',
    distributorId: 'dist-2',
    orderDate: '2024-12-27',
    status: 'processing',
    items: [
      {
        id: 2,
        productId: 2,
        productName: 'Spark Plug Set',
        quantity: 50,
        price: 125.00,
        image: '/api/placeholder/80/80'
      }
    ],
    total: 7450.00,
    shippingAddress: '456 Commerce Street, Mombasa',
    paymentMethod: 'NET15'
  },
  {
    id: 'ORD-003',
    distributorId: 'dist-1',
    orderDate: '2024-12-26',
    status: 'shipped',
    items: [
      {
        id: 3,
        productId: 3,
        productName: 'Brake Pads',
        quantity: 200,
        price: 85.00,
        image: '/api/placeholder/80/80'
      }
    ],
    total: 20020.00,
    shippingAddress: '123 Industrial Road, Nairobi',
    trackingNumber: 'TN123456789'
  }
];

// Mock support tickets data
export const mockSupportTickets: SupportTicket[] = [
  {
    id: 'TICKET-001',
    distributorId: 'dist-1',
    subject: 'Order Processing Delay',
    description: 'My order ORD-001 has been pending for 3 days without any update.',
    issueType: 'Order Issue',
    status: 'Open',
    createdAt: '2024-12-25T10:30:00Z',
    updatedAt: '2024-12-25T10:30:00Z',
    relatedOrderId: 'ORD-001',
    comments: [
      {
        id: 'comment-001',
        ticketId: 'TICKET-001',
        commenterId: 'user-1',
        commenterName: 'John Doe',
        content: 'My order ORD-001 has been pending for 3 days without any update. When can I expect it to be processed?',
        createdAt: '2024-12-25T10:30:00Z'
      }
    ]
  },
  {
    id: 'TICKET-002',
    distributorId: 'dist-2',
    subject: 'Product Catalog Access',
    description: 'Unable to access certain product categories in the catalog.',
    issueType: 'Technical Problem',
    status: 'In Progress',
    createdAt: '2024-12-24T14:15:00Z',
    updatedAt: '2024-12-24T16:30:00Z',
    assignedTo: 'admin-1',
    comments: [
      {
        id: 'comment-002',
        ticketId: 'TICKET-002',
        commenterId: 'user-2',
        commenterName: 'Jane Smith',
        content: 'I cannot see the automotive parts section in my catalog. Is this a permission issue?',
        createdAt: '2024-12-24T14:15:00Z'
      },
      {
        id: 'comment-003',
        ticketId: 'TICKET-002',
        commenterId: 'admin-1',
        commenterName: 'Support Team',
        content: 'Thank you for reporting this. We are checking your account permissions and will update you shortly.',
        createdAt: '2024-12-24T16:30:00Z'
      }
    ]
  },
  {
    id: 'TICKET-003',
    distributorId: 'dist-3',
    subject: 'Billing Question',
    description: 'Need clarification on invoice charges.',
    issueType: 'Product Question',
    status: 'Closed',
    createdAt: '2024-12-23T09:00:00Z',
    updatedAt: '2024-12-23T17:45:00Z',
    assignedTo: 'admin-2',
    comments: [
      {
        id: 'comment-004',
        ticketId: 'TICKET-003',
        commenterId: 'user-3',
        commenterName: 'Mike Johnson',
        content: 'I see additional charges on my invoice INV-12345. Can you explain what these are for?',
        createdAt: '2024-12-23T09:00:00Z'
      },
      {
        id: 'comment-005',
        ticketId: 'TICKET-003',
        commenterId: 'admin-2',
        commenterName: 'Billing Support',
        content: 'The additional charges are for expedited shipping that was requested for your last order. I have sent you a detailed breakdown via email.',
        createdAt: '2024-12-23T17:45:00Z'
      }
    ]
  }
];

// Additional helper function for cart management
export const addToCart = (items: CartItem[] | string, quantity?: number): boolean => {
  // Mock function to add items to cart
  if (Array.isArray(items)) {
    // Handle array of cart items
    return true;
  } else {
    // Handle single product with quantity
    return true;
  }
};

// Additional helper functions for missing exports
export const getProductVisibility = (productId: string): ProductVisibility | undefined => {
  return productVisibility.find(pv => pv.productId === productId);
};

export const getUserRole = (userId: string): UserRole | undefined => {
  return userRoles.find(role => role.id === userId);
};

export const savedCarts: SavedCart[] = [
  {
    id: 'cart-1',
    name: 'Weekly Order',
    userId: 'user-1',
    distributorId: 'dist-1',
    isShared: false,
    totalValue: 2250.00,
    items: [
      {
        id: 1,
        productId: 1,
        productName: 'Thermal Radiator',
        quantity: 50,
        price: 45.00,
        image: '/api/placeholder/80/80'
      }
    ],
    createdAt: '2024-12-20T10:00:00Z',
    updatedAt: '2024-12-20T10:00:00Z'
  }
];

export const mockAnnouncements = [
  {
    id: 'ann-1',
    title: 'New Product Launch',
    content: '<p>We are excited to announce our new line of automotive parts.</p>',
    createdAt: '2024-12-20',
    expirationDate: '2025-01-20',
    targetGroupIds: ['platinum', 'gold'],
    isPinned: true
  },
  {
    id: 'ann-2',
    title: 'Holiday Schedule',
    content: '<p>Please note our updated holiday schedule for December.</p>',
    createdAt: '2024-12-15',
    expirationDate: '2025-01-02',
    targetGroupIds: [],
    isPinned: false
  }
];

export const getSharedCart = (token: string): SavedCart | null => {
  return savedCarts[0] || null;
};

export const getOrdersForDistributor = (distributorId: string): Order[] => {
  return mockOrders.filter(order => order.distributorId === distributorId);
};

export const autoUpdateOrderStatuses = (): void => {
  // Mock function to auto-update order statuses
};

export const getOrderStatusHistory = (orderId: string): any[] => {
  return [];
};

export const updateOrderStatus = (orderId: string, status: string): boolean => {
  return true;
};
