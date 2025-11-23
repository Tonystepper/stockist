import fs from 'fs'
import path from 'path'
import { Order } from '@/types/pricing'

const DATA_DIR = path.join(process.cwd(), 'data')
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json')

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

// Initialize orders file if it doesn't exist
if (!fs.existsSync(ORDERS_FILE)) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2))
}

export const orderStore = {
  // Get all orders
  getAll: (): Order[] => {
    try {
      const data = fs.readFileSync(ORDERS_FILE, 'utf-8')
      return JSON.parse(data)
    } catch (error) {
      console.error('Error reading orders:', error)
      return []
    }
  },

  // Get order by ID
  getById: (id: string): Order | null => {
    const orders = orderStore.getAll()
    return orders.find(order => order.id === id) || null
  },

  // Get orders by distributor ID
  getByDistributorId: (distributorId: string): Order[] => {
    const orders = orderStore.getAll()
    return orders.filter(order => order.distributorId === distributorId)
  },

  // Create new order
  create: (orderData: Omit<Order, 'id' | 'orderDate' | 'status' | 'lastStatusUpdate'>): Order => {
    const orders = orderStore.getAll()
    
    const newOrder: Order = {
      ...orderData,
      id: `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      orderDate: new Date().toISOString(),
      status: 'pending',
      lastStatusUpdate: new Date().toISOString()
    }

    orders.push(newOrder)
    orderStore.saveAll(orders)
    return newOrder
  },

  // Update order
  update: (id: string, updates: Partial<Order>): Order | null => {
    const orders = orderStore.getAll()
    const index = orders.findIndex(order => order.id === id)
    
    if (index === -1) return null

    orders[index] = {
      ...orders[index],
      ...updates,
      lastStatusUpdate: new Date().toISOString()
    }

    orderStore.saveAll(orders)
    return orders[index]
  },

  // Update order status
  updateStatus: (id: string, status: Order['status'], trackingNumber?: string): Order | null => {
    const updates: Partial<Order> = { status }
    
    if (trackingNumber) {
      updates.trackingNumber = trackingNumber
    }

    // Set estimated delivery for shipped orders (example: 3-5 business days)
    if (status === 'shipped' && !updates.estimatedDelivery) {
      const delivery = new Date()
      delivery.setDate(delivery.getDate() + 4) // 4 days from now
      updates.estimatedDelivery = delivery.toISOString()
    }

    return orderStore.update(id, updates)
  },

  // Delete order
  delete: (id: string): boolean => {
    const orders = orderStore.getAll()
    const initialLength = orders.length
    const filteredOrders = orders.filter(order => order.id !== id)
    
    if (filteredOrders.length !== initialLength) {
      orderStore.saveAll(filteredOrders)
      return true
    }
    return false
  },

  // Get orders by status
  getByStatus: (status: Order['status']): Order[] => {
    const orders = orderStore.getAll()
    return orders.filter(order => order.status === status)
  },

  // Get orders from today
  getTodaysOrders: (): Order[] => {
    const orders = orderStore.getAll()
    const today = new Date().toISOString().split('T')[0]
    return orders.filter(order => order.orderDate.startsWith(today))
  },

  // Get pending orders from today
  getTodaysPendingOrders: (): Order[] => {
    const orders = orderStore.getTodaysOrders()
    return orders.filter(order => order.status === 'pending')
  },

  // Save all orders to file
  saveAll: (orders: Order[]): void => {
    try {
      fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2))
    } catch (error) {
      console.error('Error saving orders:', error)
      throw error
    }
  },

  // Get orders stats
  getStats: () => {
    const orders = orderStore.getAll()
    const today = new Date().toISOString().split('T')[0]
    
    return {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      processing: orders.filter(o => o.status === 'processing').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
      todayTotal: orders.filter(o => o.orderDate.startsWith(today)).length,
      todayPending: orders.filter(o => o.orderDate.startsWith(today) && o.status === 'pending').length,
      totalRevenue: orders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, order) => sum + order.total, 0),
      todayRevenue: orders
        .filter(o => o.orderDate.startsWith(today) && o.status !== 'cancelled')
        .reduce((sum, order) => sum + order.total, 0)
    }
  }
}