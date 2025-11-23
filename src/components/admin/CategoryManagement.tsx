'use client'

import { useState, useEffect, ChangeEvent, FC, ReactNode, useCallback } from 'react'
import { Category } from '@/types'
import { 
  PlusIcon,
  PencilIcon,
  TrashIcon,
  FolderIcon,
  FolderOpenIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  TagIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import { XMarkIcon } from '@heroicons/react/20/solid'

interface CategoryFormData {
  name: string
  description: string
  slug: string
  parentId: string
  isActive: boolean
  sortOrder: number
}

const Modal: FC<{ title: string; onClose: () => void; children: ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
    <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg max-h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <XMarkIcon className="h-6 w-6" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

interface CategoryFormProps {
  formData: CategoryFormData;
  onNameChange: (name: string) => void;
  onFormDataChange: (data: Partial<CategoryFormData>) => void;
  categories: Category[];
}

const CategoryForm: FC<CategoryFormProps> = ({ formData, onNameChange, onFormDataChange, categories }) => {
  const rootCategories = categories.filter(cat => !cat.parentId);

  const getSubcategories = (parentId: string): Category[] => {
    return categories.filter(cat => cat.parentId === parentId);
  };

  const renderCategoryOptions = (cats: Category[], level: number = 0): JSX.Element[] => {
    let options: JSX.Element[] = [];
    cats.forEach(category => {
      options.push(
        <option key={category.id} value={category.id}>
          {'  '.repeat(level)}{category.name}
        </option>
      );
      const children = getSubcategories(category.id);
      if (children.length > 0) {
        options = options.concat(renderCategoryOptions(children, level + 1));
      }
    });
    return options;
  };

  return (
    <form className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Category Name</label>
        <input 
          type="text" 
          id="name" 
          value={formData.name} 
          onChange={(e) => onNameChange(e.target.value)} 
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" 
        />
      </div>
      <div>
        <label htmlFor="slug" className="block text-sm font-medium text-gray-700">Slug</label>
        <input 
          type="text" 
          id="slug" 
          value={formData.slug} 
          onChange={(e) => onFormDataChange({slug: e.target.value})} 
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 sm:text-sm" 
          readOnly 
        />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
        <textarea 
          id="description" 
          value={formData.description} 
          onChange={(e) => onFormDataChange({description: e.target.value})} 
          rows={3} 
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>
      <div>
        <label htmlFor="parentId" className="block text-sm font-medium text-gray-700">Parent Category</label>
        <select 
          id="parentId" 
          value={formData.parentId} 
          onChange={(e) => onFormDataChange({parentId: e.target.value})} 
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        >
          <option value="">None (Root Category)</option>
          {renderCategoryOptions(rootCategories)}
        </select>
      </div>
      <div>
        <label htmlFor="sortOrder" className="block text-sm font-medium text-gray-700">Sort Order</label>
        <input 
          type="number" 
          id="sortOrder" 
          value={formData.sortOrder} 
          onChange={(e) => onFormDataChange({sortOrder: parseInt(e.target.value) || 0})} 
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" 
        />
      </div>
      <div className="flex items-center">
        <input 
          id="isActive" 
          type="checkbox" 
          checked={formData.isActive} 
          onChange={(e) => onFormDataChange({isActive: e.target.checked})} 
          className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" 
        />
        <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">Active</label>
      </div>
    </form>
  );
};

export function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [canForceDelete, setCanForceDelete] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    description: '',
    slug: '',
    parentId: '',
    isActive: true,
    sortOrder: 1
  })

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    setIsLoading(true)
    try {
      console.log('🔄 Fetching categories...')
      const response = await fetch('/api/categories');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch categories`);
      }
      const data = await response.json();
      console.log('📦 Raw API response:', data);
      
      const transformedCategories: Category[] = data.categories.map((c: any) => ({
        id: String(c.id),
        name: c.name,
        description: c.description || '',
        slug: c.slug || '',
        parentId: c.parent_id ? String(c.parent_id) : undefined,
        isActive: c.is_active,
        sortOrder: c.sort_order || 0,
        createdAt: c.created_at,
        updatedAt: c.updated_at || c.created_at,
      }));
      
      console.log('🔄 Transformed categories:', transformedCategories);
      setCategories(transformedCategories)
    } catch (error) {
      console.error('❌ Error fetching categories:', error)
      alert(`Failed to load categories: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false)
    }
  }

  const rootCategories = categories.filter(cat => !cat.parentId)
  
  const getSubcategories = (parentId: string) => 
    categories.filter(cat => cat.parentId === parentId).sort((a, b) => a.sortOrder - b.sortOrder);

  const toggleExpanded = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId)
    } else {
      newExpanded.add(categoryId)
    }
    setExpandedCategories(newExpanded)
  }

  const handleAddCategory = async () => {
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create category');
      }

      await fetchCategories();
      closeAddModal();
    } catch (error) {
      console.error('Error adding category:', error);
    }
  };

  const handleUpdateCategory = async () => {
    if (!selectedCategory) return;

    try {
      const response = await fetch(`/api/categories/${selectedCategory.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update category');
      }

      console.log('✅ Category updated successfully:', result);
      await fetchCategories();
      closeEditModal();
      
      // Show success feedback (you could add a toast notification here)
      alert('Category updated successfully!');
    } catch (error) {
      console.error('Error updating category:', error);
      // Show error feedback
      alert(`Failed to update category: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleDeleteCategory = async (forceDelete: boolean = false) => {
    if (!selectedCategory) return;

    try {
      setDeleteError(null);
      const url = forceDelete 
        ? `/api/categories/${selectedCategory.id}?force=true`
        : `/api/categories/${selectedCategory.id}`;
        
      const response = await fetch(url, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        setDeleteError(result.error);
        setCanForceDelete(result.canForceDelete || false);
        return;
      }

      console.log('✅ Category deleted successfully:', result);
      await fetchCategories();
      closeDeleteModal();
      
      // Show success message
      const message = result.deletedCount > 1 
        ? `Successfully deleted ${result.deletedCount} categories`
        : 'Category deleted successfully';
      alert(message);
    } catch (error) {
      console.error('Error deleting category:', error);
      setDeleteError(`Failed to delete category: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim()
  }

  const handleNameChange = useCallback((name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: generateSlug(name)
    }));
  }, []);

  const handleFormDataChange = useCallback((updates: Partial<CategoryFormData>) => {
    setFormData(prev => ({
      ...prev,
      ...updates
    }));
  }, []);

  const openAddModal = (parentId?: string) => {
    resetFormData();
    if (parentId) {
      setFormData(prev => ({ ...prev, parentId }));
    }
    setIsAddModalOpen(true);
  }

  const closeAddModal = () => setIsAddModalOpen(false);

  const resetFormData = () => {
    setFormData({
      name: '',
      description: '',
      slug: '',
      parentId: '',
      isActive: true,
      sortOrder: 1
    });
  }

  const openEditModal = (category: Category) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      slug: category.slug,
      parentId: category.parentId || '',
      isActive: category.isActive,
      sortOrder: category.sortOrder
    });
    setIsEditModalOpen(true);
  }

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedCategory(null);
    resetFormData();
  }

  const openDeleteModal = (category: Category) => {
    setSelectedCategory(category);
    setDeleteError(null);
    setCanForceDelete(false);
    setIsDeleteModalOpen(true);
  }

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedCategory(null);
    setDeleteError(null);
    setCanForceDelete(false);
  }

  const CategoryItem: FC<{ category: Category; level: number }> = ({ category, level }) => {
    const subcategories = getSubcategories(category.id);
    const isExpanded = expandedCategories.has(category.id);
  
    return (
      <div>
        <div className={`flex items-center justify-between p-2 rounded-md ${level > 0 ? 'bg-gray-50' : 'bg-white'}`}>
          <div className="flex items-center gap-2">
            <div style={{ paddingLeft: `${level * 1.5}rem` }}>
              {subcategories.length > 0 ? (
                <button onClick={() => toggleExpanded(category.id)} className="p-1 rounded-full hover:bg-gray-200">
                  {isExpanded ? <ChevronDownIcon className="h-4 w-4" /> : <ChevronRightIcon className="h-4 w-4" />}
                </button>
              ) : (
                <span className="w-6 inline-block"></span>
              )}
            </div>
            {isExpanded ? <FolderOpenIcon className="h-5 w-5 text-amber-500" /> : <FolderIcon className="h-5 w-5 text-amber-500" />}
            <span className={`font-medium ${category.isActive ? 'text-gray-800' : 'text-gray-400 line-through'}`}>{category.name}</span>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">/{category.slug}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => openAddModal(category.id)} className="p-1 text-gray-500 hover:text-green-600"><PlusIcon className="h-4 w-4" /></button>
            <button onClick={() => openEditModal(category)} className="p-1 text-gray-500 hover:text-blue-600"><PencilIcon className="h-4 w-4" /></button>
            <button onClick={() => openDeleteModal(category)} className="p-1 text-gray-500 hover:text-red-600"><TrashIcon className="h-4 w-4" /></button>
          </div>
        </div>
        {isExpanded && subcategories.length > 0 && (
          <div className="pl-6">
            {subcategories.map(sub => <CategoryItem key={sub.id} category={sub} level={level + 1} />)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center"><TagIcon className="h-6 w-6 mr-2"/>Category Management</h2>
          <p className="mt-1 text-sm text-gray-500">Organize your product catalog by adding, editing, and structuring categories.</p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16">
          <button
            type="button"
            onClick={() => openAddModal()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
            Add Category
          </button>
        </div>
      </div>

      <div className="mt-8 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            {isLoading ? (
              <p>Loading categories...</p>
            ) : (
              <div className="space-y-1">
                {rootCategories.map(category => (
                  <CategoryItem 
                    key={category.id}
                    category={category}
                    level={0}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {isAddModalOpen && (
        <Modal title="Add New Category" onClose={closeAddModal}>
          <CategoryForm 
            formData={formData}
            onNameChange={handleNameChange}
            onFormDataChange={handleFormDataChange}
            categories={categories}
          />
          <div className="mt-6 flex justify-end gap-4">
            <button onClick={closeAddModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">Cancel</button>
            <button onClick={handleAddCategory} className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700">Save Category</button>
          </div>
        </Modal>
      )}

      {isEditModalOpen && selectedCategory && (
        <Modal title="Edit Category" onClose={closeEditModal}>
          <CategoryForm 
            formData={formData}
            onNameChange={handleNameChange}
            onFormDataChange={handleFormDataChange}
            categories={categories}
          />
          <div className="mt-6 flex justify-end gap-4">
            <button onClick={closeEditModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">Cancel</button>
            <button onClick={handleUpdateCategory} className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700">Save Changes</button>
          </div>
        </Modal>
      )}

      {isDeleteModalOpen && selectedCategory && (
        <Modal title="Delete Category" onClose={closeDeleteModal}>
          <div className="text-center">
            <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-600" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">Are you sure?</h3>
            <p className="mt-2 text-sm text-gray-500">
              You are about to permanently delete the category "{selectedCategory.name}". This action cannot be undone and will remove the category completely from the database.
            </p>
            
            {deleteError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <div className="flex">
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">
                      Cannot delete category
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      {deleteError}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="mt-6 flex justify-center gap-4">
            <button 
              onClick={closeDeleteModal} 
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
            >
              Cancel
            </button>
            <button 
              onClick={() => handleDeleteCategory(false)} 
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md shadow-sm hover:bg-red-700"
            >
              Delete Category
            </button>
            {canForceDelete && (
              <button 
                onClick={() => handleDeleteCategory(true)} 
                className="px-4 py-2 text-sm font-medium text-white bg-red-800 border border-transparent rounded-md shadow-sm hover:bg-red-900"
              >
                Force Delete All
              </button>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}

