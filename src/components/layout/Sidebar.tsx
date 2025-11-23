'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { 
  HomeIcon,
  ShoppingBagIcon,
  Squares2X2Icon,
  ClipboardDocumentListIcon,
  UserIcon,
  CogIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloudArrowUpIcon,
  HeartIcon,
  ShoppingCartIcon,
  BookmarkIcon,
  ChatBubbleLeftRightIcon,
  ArrowsUpDownIcon
} from '@heroicons/react/24/outline'
import { useAuth } from '@/contexts/AuthContext'
import { UserRole } from '@/types'

const distributorNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Products', href: '/products', icon: ShoppingBagIcon },
  { name: 'Categories', href: '/categories', icon: Squares2X2Icon },
  { name: 'Orders', href: '/orders', icon: ClipboardDocumentListIcon },
  { name: 'Bulk Upload', href: '/bulk-order', icon: CloudArrowUpIcon },
  { name: 'Shopping Lists', href: '/shopping-lists', icon: HeartIcon },
  { name: 'Cart', href: '/cart', icon: ShoppingCartIcon },
  { name: 'Saved Carts', href: '/saved-carts', icon: BookmarkIcon },
  { name: 'Support', href: '/support', icon: ChatBubbleLeftRightIcon },
  { name: 'Account', href: '/account', icon: UserIcon },
]

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { currentUser, switchUser, logout } = useAuth()

  const handleRoleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    switchUser(event.target.value as UserRole);
  };

  const navigation = distributorNavigation;

  return (
    <>
      {/* Desktop Sidebar */}
      <div className={`hidden lg:flex lg:flex-col ${isCollapsed ? 'lg:w-16' : 'lg:w-64'} transition-all duration-300`}>
        <div className="flex flex-col flex-1 bg-white border-r border-gray-200">
          {/* Collapse Toggle */}
          <div className="flex items-center justify-end p-4 border-b border-gray-200">
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
            >
              {isCollapsed ? (
                <ChevronRightIcon className="h-5 w-5" />
              ) : (
                <ChevronLeftIcon className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 py-4 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                    group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200
                    ${isActive
                      ? 'bg-green-100 text-green-900 border-r-2 border-green-500'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                  title={isCollapsed ? item.name : ''}
                >
                  <item.icon
                    className={`
                      ${isCollapsed ? 'mx-auto' : 'mr-3'} h-5 w-5 flex-shrink-0
                      ${isActive ? 'text-green-500' : 'text-gray-400 group-hover:text-gray-500'}
                    `}
                  />
                  {!isCollapsed && item.name}
                </Link>
              )
            })}
          </nav>

          {/* User Role Switcher (for demo - only for Admin users) */}
          {!isCollapsed && currentUser && currentUser.role === 'Admin' && (
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center mb-2">
                <ArrowsUpDownIcon className="h-5 w-5 text-gray-500 mr-2" />
                <label htmlFor="role-switcher" className="text-sm font-medium text-gray-700">Switch Role:</label>
              </div>
              <select
                id="role-switcher"
                value={currentUser.role}
                onChange={handleRoleChange}
                className="w-full p-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="Admin">Admin</option>
                <option value="Product Manager">Product Manager</option>
                <option value="Sales Rep">Sales Rep</option>
                <option value="Distributor User">Distributor User</option>
              </select>
            </div>
          )}

          {/* User Info (when not collapsed) */}
          {!isCollapsed && currentUser && (
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <UserIcon className="h-5 w-5 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-700">{currentUser.name}</p>
                  <p className="text-xs text-gray-500">{currentUser.role}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  logout()
                  router.push('/login')
                }}
                className="w-full flex items-center justify-center px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200">
        <nav className="flex justify-around">
          {navigation.slice(0, 4).map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  flex flex-col items-center py-2 px-1 text-xs
                  ${isActive ? 'text-green-600' : 'text-gray-600'}
                `}
              >
                <item.icon className="h-6 w-6 mb-1" />
                <span className="truncate w-full text-center">{item.name}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </>
  )
}

