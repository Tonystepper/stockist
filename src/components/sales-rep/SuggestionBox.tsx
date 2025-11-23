'use client'

import { useState, useEffect } from 'react'
import { 
  LightBulbIcon,
  EyeSlashIcon,
  UserIcon,
  PaperAirplaneIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from '@heroicons/react/24/outline'

interface SuggestionCategory {
  id: string
  name: string
  description?: string
}

interface Suggestion {
  id: string
  salesRepId: string
  isAnonymous: boolean
  categoryId: string | null
  title: string
  description: string
  priority: string
  status: string
  response: string | null
  respondedBy: string | null
  respondedAt: string | null
  createdAt: string
  updatedAt: string
  categoryName?: string
  responderName?: string
}

interface SuggestionBoxProps {
  salesRepId: string
}

export default function SuggestionBox({ salesRepId }: SuggestionBoxProps) {
  const [showForm, setShowForm] = useState(false)
  const [categories, setCategories] = useState<SuggestionCategory[]>([])
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null)

  // Form fields
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [isAnonymous, setIsAnonymous] = useState(false)

  useEffect(() => {
    fetchCategories()
    fetchSuggestions()
  }, [salesRepId])

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/admin/suggestion-categories')
      const result = await response.json()
      if (result.success) {
        setCategories(result.data)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchSuggestions = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/sales-rep/${salesRepId}/suggestions`)
      const result = await response.json()
      if (result.success) {
        setSuggestions(result.data)
      } else {
        setError('Failed to load suggestions')
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error)
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!title.trim() || !description.trim()) {
      setError('Please fill in all required fields')
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`/api/sales-rep/${salesRepId}/suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId: categoryId || null,
          priority,
          isAnonymous,
        }),
      })

      const result = await response.json()

      if (result.success) {
        setSuccess('Suggestion submitted successfully!')
        // Reset form
        setTitle('')
        setDescription('')
        setCategoryId('')
        setPriority('medium')
        setIsAnonymous(false)
        setShowForm(false)
        // Refresh suggestions list
        fetchSuggestions()
      } else {
        setError(result.error || 'Failed to submit suggestion')
      }
    } catch (error) {
      console.error('Error submitting suggestion:', error)
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'reviewed':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'in-progress':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'implemented':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <ClockIcon className="h-4 w-4" />
      case 'implemented':
        return <CheckCircleIcon className="h-4 w-4" />
      case 'rejected':
        return <XCircleIcon className="h-4 w-4" />
      default:
        return <ClockIcon className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Suggestion Box</h2>
          <p className="text-sm text-gray-600 mt-1">
            Share your ideas and feedback to help improve our operations
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 flex items-center gap-2"
        >
          <LightBulbIcon className="h-5 w-5" />
          {showForm ? 'Cancel' : 'New Suggestion'}
        </button>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {/* Suggestion Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Submit a Suggestion</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Brief summary of your suggestion"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide detailed information about your suggestion..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-md">
              <input
                type="checkbox"
                id="anonymous"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="anonymous" className="flex items-center text-sm text-gray-700 cursor-pointer">
                <EyeSlashIcon className="h-5 w-5 mr-2 text-gray-500" />
                <span>
                  Submit anonymously
                  <span className="block text-xs text-gray-500 mt-0.5">
                    Your identity will be hidden from administrators
                  </span>
                </span>
              </label>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <PaperAirplaneIcon className="h-4 w-4" />
                {loading ? 'Submitting...' : 'Submit Suggestion'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Suggestions List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Your Suggestions</h3>
          <p className="text-sm text-gray-600 mt-1">
            Track the status of your submitted suggestions
          </p>
        </div>

        {loading && suggestions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Loading suggestions...
          </div>
        ) : suggestions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <LightBulbIcon className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>No suggestions yet. Be the first to share your ideas!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {suggestions.map((suggestion) => (
              <div key={suggestion.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-base font-semibold text-gray-900">
                        {suggestion.title}
                      </h4>
                      {suggestion.isAnonymous && (
                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 border border-gray-200 rounded">
                          <EyeSlashIcon className="h-3 w-3 mr-1" />
                          Anonymous
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3 text-sm text-gray-600 mb-3">
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(suggestion.status)}`}>
                        {getStatusIcon(suggestion.status)}
                        <span className="ml-1.5 capitalize">{suggestion.status}</span>
                      </span>
                      {suggestion.categoryName && (
                        <span className="text-gray-500">• {suggestion.categoryName}</span>
                      )}
                      <span className="text-gray-500">
                        • {new Date(suggestion.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {expandedSuggestion === suggestion.id ? (
                      <>
                        <p className="text-sm text-gray-700 mb-4 whitespace-pre-wrap">
                          {suggestion.description}
                        </p>

                        {suggestion.response && (
                          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <UserIcon className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-semibold text-blue-900">
                                Admin Response
                              </span>
                              {suggestion.respondedAt && (
                                <span className="text-xs text-blue-600">
                                  • {new Date(suggestion.respondedAt).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-blue-800 whitespace-pre-wrap">
                              {suggestion.response}
                            </p>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {suggestion.description}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setExpandedSuggestion(
                    expandedSuggestion === suggestion.id ? null : suggestion.id
                  )}
                  className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                >
                  {expandedSuggestion === suggestion.id ? (
                    <>
                      <ChevronUpIcon className="h-4 w-4" />
                      Show Less
                    </>
                  ) : (
                    <>
                      <ChevronDownIcon className="h-4 w-4" />
                      Show More
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
