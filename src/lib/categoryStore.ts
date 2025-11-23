// In-memory storage for categories during development
// This will be replaced by database in production

import { Category } from '@/types'
import fs from 'fs'
import path from 'path'

const STORAGE_FILE = path.join(process.cwd(), 'data', 'categories.json')

// Default categories
const defaultCategories: Category[] = [
  {
    id: '1',
    name: 'Electronics',
    description: 'Electronic devices and gadgets',
    slug: 'electronics',
    isActive: true,
    sortOrder: 1,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Computer Hardware',
    description: 'Computer components and accessories',
    slug: 'computer-hardware',
    isActive: true,
    sortOrder: 2,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'Office Supplies',
    description: 'Office and business supplies',
    slug: 'office-supplies',
    isActive: true,
    sortOrder: 3,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    name: 'Home & Garden',
    description: 'Home improvement and garden supplies',
    slug: 'home-garden',
    isActive: true,
    sortOrder: 4,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
]

class CategoryStore {
  private categories: Category[] = []
  private nextId: number = 1000

  constructor() {
    this.loadCategories()
  }

  private ensureDataDirectory() {
    const dataDir = path.dirname(STORAGE_FILE)
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
  }

  private loadCategories() {
    try {
      this.ensureDataDirectory()
      
      if (fs.existsSync(STORAGE_FILE)) {
        const data = fs.readFileSync(STORAGE_FILE, 'utf8')
        const savedData = JSON.parse(data)
        this.categories = savedData.categories || []
        this.nextId = savedData.nextId || 1000
        console.log(`📁 Loaded ${this.categories.length} categories from storage`)
      } else {
        // Initialize with default categories
        this.categories = [...defaultCategories]
        this.nextId = Math.max(...this.categories.map(c => parseInt(c.id))) + 1
        this.saveCategories() // Save initial data
        console.log(`📁 Initialized with ${this.categories.length} default categories`)
      }
    } catch (error) {
      console.error('❌ Error loading categories from storage:', error)
      // Fallback to default categories
      this.categories = [...defaultCategories]
      this.nextId = Math.max(...this.categories.map(c => parseInt(c.id))) + 1
    }
  }

  private saveCategories() {
    try {
      this.ensureDataDirectory()
      const data = {
        categories: this.categories,
        nextId: this.nextId,
        lastUpdated: new Date().toISOString()
      }
      fs.writeFileSync(STORAGE_FILE, JSON.stringify(data, null, 2))
      console.log(`💾 Saved ${this.categories.length} categories to storage`)
    } catch (error) {
      console.error('❌ Error saving categories to storage:', error)
    }
  }

  getAllCategories(): Category[] {
    return [...this.categories]
  }

  getActiveCategories(): Category[] {
    return this.categories.filter(c => c.isActive)
  }

  getCategoryById(id: string): Category | null {
    return this.categories.find(c => c.id === id) || null
  }

  getCategoryBySlug(slug: string): Category | null {
    return this.categories.find(c => c.slug === slug) || null
  }

  getChildCategories(parentId: string): Category[] {
    return this.categories.filter(c => c.parentId === parentId)
  }

  getRootCategories(): Category[] {
    return this.categories.filter(c => !c.parentId)
  }

  addCategory(categoryData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Category {
    const newCategory: Category = {
      ...categoryData,
      id: this.nextId.toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    this.categories.push(newCategory)
    this.nextId++
    this.saveCategories() // Auto-save after adding
    console.log(`📦 Added category to memory store: ${newCategory.name} (ID: ${newCategory.id})`)
    
    return newCategory
  }

  updateCategory(id: string, categoryData: Partial<Category>): Category | null {
    const index = this.categories.findIndex(c => c.id === id)
    if (index === -1) return null

    this.categories[index] = {
      ...this.categories[index],
      ...categoryData,
      id, // Ensure ID doesn't change
      updatedAt: new Date().toISOString()
    }
    
    this.saveCategories() // Auto-save after updating
    console.log(`📝 Updated category in memory store: ${this.categories[index].name} (ID: ${id})`)
    
    return this.categories[index]
  }

  deleteCategory(id: string, force: boolean = false): boolean {
    const index = this.categories.findIndex(c => c.id === id)
    if (index === -1) return false

    // Check if category has children
    const childCategories = this.categories.filter(c => c.parentId === id)
    if (childCategories.length > 0) {
      if (!force) {
        console.log(`❌ Cannot delete category ${id}: has ${childCategories.length} child categories. Use force=true to delete anyway.`)
        return false
      } else {
        // If forcing deletion, also delete all child categories recursively
        console.log(`⚠️ Force deleting category ${id} and its ${childCategories.length} child categories...`)
        for (const child of childCategories) {
          this.deleteCategory(child.id, true) // Recursive delete of children
        }
      }
    }

    const deletedCategory = this.categories[index]
    this.categories.splice(index, 1)
    this.saveCategories() // Auto-save after deleting
    console.log(`🗑️ Permanently deleted category from memory store: ${deletedCategory.name} (ID: ${id})`)
    
    return true
  }

  // New method for safe deletion that returns detailed information
  deleteCategoryWithInfo(id: string, force: boolean = false): { success: boolean; message: string; deletedCount: number } {
    const category = this.getCategoryById(id)
    if (!category) {
      return { success: false, message: 'Category not found', deletedCount: 0 }
    }

    const childCategories = this.categories.filter(c => c.parentId === id)
    
    if (childCategories.length > 0 && !force) {
      return { 
        success: false, 
        message: `Cannot delete category "${category.name}" because it has ${childCategories.length} child categories. Use force delete to remove all child categories as well.`,
        deletedCount: 0
      }
    }

    let deletedCount = 0
    
    // Count total categories that will be deleted (including children)
    const countDeletedCategories = (catId: string): number => {
      const children = this.categories.filter(c => c.parentId === catId)
      let count = 1 // Count the category itself
      for (const child of children) {
        count += countDeletedCategories(child.id)
      }
      return count
    }

    deletedCount = countDeletedCategories(id)
    
    const success = this.deleteCategory(id, force)
    
    if (success) {
      return {
        success: true,
        message: `Successfully deleted ${deletedCount} category(ies) including "${category.name}"`,
        deletedCount
      }
    } else {
      return {
        success: false,
        message: 'Failed to delete category',
        deletedCount: 0
      }
    }
  }

  searchCategories(searchTerm: string): Category[] {
    const term = searchTerm.toLowerCase()
    return this.categories.filter(category =>
      category.name.toLowerCase().includes(term) ||
      category.description.toLowerCase().includes(term) ||
      category.slug.toLowerCase().includes(term)
    )
  }
}

// Export singleton instance
const categoryStore = new CategoryStore()
export default categoryStore