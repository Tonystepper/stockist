'use client'

import { useState, useRef, useEffect } from 'react'
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'

// Mock data for suggestions
const mockSuggestions = [
  { id: 1, name: 'Wireless Bluetooth Headphones', type: 'product' },
  { id: 2, name: 'Gaming Mouse Pad', type: 'product' },
  { id: 3, name: 'USB-C Cable 6ft', type: 'product' },
  { id: 4, name: 'Electronics', type: 'category' },
  { id: 5, name: 'Computer Accessories', type: 'category' },
  { id: 6, name: 'Gaming Gear', type: 'category' },
]

interface SearchBarProps {
  placeholder?: string
  onSearch?: (query: string) => void
}

export function SearchBar({ placeholder = 'Search products or categories...', onSearch }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<typeof mockSuggestions>([])
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (value: string) => {
    setQuery(value)
    setSelectedIndex(-1)
    
    if (value.trim().length > 0) {
      // Filter suggestions based on query
      const filtered = mockSuggestions.filter(item =>
        item.name.toLowerCase().includes(value.toLowerCase())
      )
      setSuggestions(filtered.slice(0, 6)) // Limit to 6 suggestions
      setIsOpen(true)
    } else {
      setSuggestions([])
      setIsOpen(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : 0))
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : suggestions.length - 1))
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0) {
          handleSuggestionClick(suggestions[selectedIndex])
        } else {
          handleSearch()
        }
        break
      case 'Escape':
        setIsOpen(false)
        setSelectedIndex(-1)
        inputRef.current?.blur()
        break
    }
  }

  const handleSuggestionClick = (suggestion: typeof mockSuggestions[0]) => {
    if (suggestion.type === 'product') {
      setQuery(suggestion.name)
      setIsOpen(false)
      // Navigate to product or perform search
      onSearch?.(suggestion.name)
    } else if (suggestion.type === 'category') {
      // Navigate to category page
      window.location.href = `/products?category=${encodeURIComponent(suggestion.name)}`
    }
  }

  const handleSearch = () => {
    if (query.trim()) {
      setIsOpen(false)
      onSearch?.(query)
      // Navigate to search results
      window.location.href = `/products?search=${encodeURIComponent(query)}`
    }
  }

  const clearSearch = () => {
    setQuery('')
    setSuggestions([])
    setIsOpen(false)
    inputRef.current?.focus()
  }

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl mx-auto">
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query && setSuggestions.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-3 text-lg border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 shadow-sm"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Search Suggestions Dropdown */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <button
              key={`${suggestion.type}-${suggestion.id}`}
              onClick={() => handleSuggestionClick(suggestion)}
              className={`w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center justify-between ${
                index === selectedIndex ? 'bg-green-50 text-green-700' : ''
              } ${index === 0 ? 'rounded-t-lg' : ''} ${index === suggestions.length - 1 ? 'rounded-b-lg' : ''}`}
            >
              <div className="flex-1">
                <div className="font-medium text-gray-900">{suggestion.name}</div>
              </div>
              <div className="ml-2">
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                  suggestion.type === 'product' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {suggestion.type}
                </span>
              </div>
            </button>
          ))}
          
          {/* Show all results option */}
          <Link
            href={`/products?search=${encodeURIComponent(query)}`}
            className="block w-full px-4 py-3 text-left border-t border-gray-200 text-green-600 hover:bg-green-50 font-medium rounded-b-lg"
            onClick={() => setIsOpen(false)}
          >
            Search for &quot;{query}&quot; in all products →
          </Link>
        </div>
      )}
    </div>
  )
}

