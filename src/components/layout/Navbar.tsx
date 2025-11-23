'use client'

import { useState, useEffect } from 'react'
import { Bars3Icon, XMarkIcon, ShoppingCartIcon, UserIcon } from '@heroicons/react/24/outline'
import { MagnifyingGlassIcon } from '@heroicons/react/24/solid'
import Link from 'next/link'
import { useTheme } from '@/contexts/ThemeContext'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [cartItemCount, setCartItemCount] = useState(0)
  const { theme } = useTheme()
  const { currentUser, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const updateCartCount = async () => {
      if (!currentUser?.id) {
        setCartItemCount(0);
        return;
      }

      try {
        const response = await fetch(`/api/cart?userId=${currentUser.id}`);
        const result = await response.json();

        if (response.ok && result.success && result.cart?.items) {
          const items = JSON.parse(result.cart.items);
          setCartItemCount(items.length);
        } else {
          setCartItemCount(0);
        }
      } catch (error) {
        console.error('Error loading cart count:', error);
        setCartItemCount(0);
      }
    }

    updateCartCount()

    const handleCartUpdate = () => {
      updateCartCount()
    }

    window.addEventListener('cartUpdated', handleCartUpdate)

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate)
    }
  }, [currentUser?.id])

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Mobile Menu Button */}
          <div className="flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="h-6 w-6" />
              ) : (
                <Bars3Icon className="h-6 w-6" />
              )}
            </button>
            <Link href="/" className="flex items-center">
              <div className="ml-2 lg:ml-0 flex items-center">
                <Image src={theme.logo} alt="Company Logo" width={32} height={32} className="h-8 w-auto" />
              </div>
            </Link>
          </div>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <div className="relative w-full">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="search"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Mobile Search Button */}
            <button className="md:hidden p-2 text-gray-400 hover:text-gray-500">
              <MagnifyingGlassIcon className="h-6 w-6" />
            </button>
            
            {/* Cart */}
            <div className="hidden lg:block">
              <Link href="/cart" className="relative p-2 text-gray-400 hover:text-gray-500">
                <span className="relative inline-block">
                  <ShoppingCartIcon className="h-6 w-6 text-gray-500" />
                  {cartItemCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                      {cartItemCount}
                    </span>
                  )}
                </span>
              </Link>
            </div>

            {/* User Info and Logout */}
            {currentUser && (
              <div className="flex items-center space-x-4">
                <span className="hidden sm:block text-sm text-gray-700">
                  Welcome, {currentUser.name}
                </span>
                <button
                  onClick={() => {
                    logout()
                    router.push('/login')
                  }}
                  className="flex items-center space-x-2 p-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                >
                  <UserIcon className="h-6 w-6" />
                  <span className="hidden sm:block">Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-200">
            <Link href="/products" className="block px-3 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md">
              All Products
            </Link>
            <Link href="/categories" className="block px-3 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md">
              Categories
            </Link>
            <Link href="/orders" className="block px-3 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md">
              My Orders
            </Link>
            <Link href="/saved-carts" className="block px-3 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md">
              Saved Carts
            </Link>
            <Link href="/account" className="block px-3 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md">
              Account
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}

