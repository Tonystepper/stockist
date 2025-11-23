// In-memory storage for products during development
// This will be replaced by database in production

import { Product } from '@/types/pricing'
import { products as initialProducts } from '@/lib/mockData'
import fs from 'fs'
import path from 'path'

const STORAGE_FILE = path.join(process.cwd(), 'data', 'products.json')

class ProductStore {
  private products: Product[] = []
  private nextId: number = 1000

  constructor() {
    this.loadProducts()
  }

  private ensureDataDirectory() {
    const dataDir = path.dirname(STORAGE_FILE)
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
  }

  private loadProducts() {
    try {
      this.ensureDataDirectory()
      
      if (fs.existsSync(STORAGE_FILE)) {
        const data = fs.readFileSync(STORAGE_FILE, 'utf8')
        const savedData = JSON.parse(data)
        this.products = savedData.products || []
        this.nextId = savedData.nextId || 1000
        console.log(`📁 Loaded ${this.products.length} products from storage`)
      } else {
        // Initialize with mock data only if no saved data exists
        this.products = [...initialProducts]
        this.nextId = Math.max(...this.products.map(p => p.id)) + 1
        this.saveProducts() // Save initial data
        console.log(`📁 Initialized with ${this.products.length} mock products`)
      }
    } catch (error) {
      console.error('❌ Error loading products from storage:', error)
      // Fallback to mock data
      this.products = [...initialProducts]
      this.nextId = Math.max(...this.products.map(p => p.id)) + 1
    }
  }

  private saveProducts() {
    try {
      this.ensureDataDirectory()
      const data = {
        products: this.products,
        nextId: this.nextId,
        lastUpdated: new Date().toISOString()
      }
      fs.writeFileSync(STORAGE_FILE, JSON.stringify(data, null, 2))
      console.log(`💾 Saved ${this.products.length} products to storage`)
    } catch (error) {
      console.error('❌ Error saving products to storage:', error)
    }
  }

  getAllProducts(): Product[] {
    return [...this.products]
  }

  getProductsByStatus(status: string): Product[] {
    return this.products.filter(p => p.status === status)
  }

  getProductById(id: string | number): Product | null {
    const productId = typeof id === 'string' ? parseInt(id, 10) : id
    return this.products.find(p => p.id === productId) || null
  }

  addProduct(productData: Omit<Product, 'id'>): Product {
    const newProduct: Product = {
      ...productData,
      id: this.nextId++,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    this.products.push(newProduct)
    this.saveProducts() // Auto-save after adding
    console.log(`📦 Added product to memory store: ${newProduct.name} (ID: ${newProduct.id})`)
    console.log('📋 Total products in store:', this.products.length)
    
    return newProduct
  }

  updateProduct(id: number, productData: Partial<Product>): Product | null {
    const index = this.products.findIndex(p => p.id === id)
    if (index === -1) return null

    this.products[index] = {
      ...this.products[index],
      ...productData,
      id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString()
    }

    this.saveProducts() // Auto-save after updating
    console.log(`✏️ Updated product: ${this.products[index].name} (ID: ${id})`)
    return this.products[index]
  }

  deleteProduct(id: number): boolean {
    const index = this.products.findIndex(p => p.id === id)
    if (index === -1) return false

    const deletedProduct = this.products[index]
    this.products.splice(index, 1)
    this.saveProducts() // Auto-save after deleting
    console.log(`🗑️ Deleted product: ${deletedProduct.name} (ID: ${id})`)
    return true
  }

  searchProducts(searchTerm: string, status?: string): Product[] {
    let filtered = this.products
    
    if (status) {
      filtered = filtered.filter(p => p.status === status)
    }
    
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.shortDescription.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)
      )
    }
    
    return filtered
  }
}

// Singleton instance
const productStore = new ProductStore()

export default productStore