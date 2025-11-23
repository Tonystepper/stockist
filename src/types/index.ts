// Re-export sales types
export * from './sales'

export interface CustomerGroup {
  id: string;
  name: string;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  slug: string;
  parentId?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string; // Rich text content (HTML)
  createdAt: string;
  expirationDate?: string;
  targetGroupIds: string[]; // Empty array means visible to all
  isPinned: boolean;
}

export type UserRole = 'Admin' | 'Product Manager' | 'Sales Rep' | 'Distributor User';

export interface UserPermissions {
  canManageProducts: boolean;
  canManageUsers: boolean;
  canViewReports: boolean;
  canPlaceOrders: boolean;
  canAccessAdmin: boolean;
}

export const rolesPermissions: Record<UserRole, UserPermissions> = {
  'Admin': {
    canManageProducts: true,
    canManageUsers: true,
    canViewReports: true,
    canPlaceOrders: true,
    canAccessAdmin: true,
  },
  'Product Manager': {
    canManageProducts: true,
    canManageUsers: false,
    canViewReports: true,
    canPlaceOrders: false,
    canAccessAdmin: false,
  },
  'Sales Rep': {
    canManageProducts: false,
    canManageUsers: false,
    canViewReports: true,
    canPlaceOrders: true,
    canAccessAdmin: false,
  },
  'Distributor User': {
    canManageProducts: false,
    canManageUsers: false,
    canViewReports: false,
    canPlaceOrders: true,
    canAccessAdmin: false,
  },
};

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  permissions: UserPermissions;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number; // Price per unit at time of order
}

export interface ShippingAddress {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string; // e.g., 'ORD-00123'
  distributorId: string | null;
  createdAt: string;
  updatedAt: string;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  items: OrderItem[];
  total: number;
  shippingAddress: ShippingAddress;
  trackingNumber?: string;
}
