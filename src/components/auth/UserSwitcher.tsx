'use client'

import { useState } from 'react'
import { switchUser, testUsers, currentUser } from '@/lib/mockData'
import { UserIcon, ChevronDownIcon } from '@heroicons/react/24/outline'

export function UserSwitcher({ onUserChange }: { onUserChange?: () => void }) {
  const [isOpen, setIsOpen] = useState(false)

  const handleUserSwitch = (userType: keyof typeof testUsers) => {
    switchUser(userType)
    setIsOpen(false)
    onUserChange?.()
    // Force page refresh to show new user's view
    window.location.reload()
  }

  const getCurrentUserInfo = () => {
    const userType = Object.entries(testUsers).find(([_, user]) => user.id === currentUser.id)?.[0]
    return { userType, ...currentUser }
  }

  const userInfo = getCurrentUserInfo()

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500"
      >
        <UserIcon className="h-4 w-4" />
        <span>
          {userInfo.name} ({userInfo.userType})
        </span>
        <ChevronDownIcon className="h-4 w-4" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900">Switch Test User</h3>
            <p className="text-xs text-gray-600 mt-1">
              Test different user perspectives and product visibility
            </p>
          </div>
          <div className="py-2">
            {Object.entries(testUsers).map(([userType, user]) => (
              <button
                key={user.id}
                onClick={() => handleUserSwitch(userType as keyof typeof testUsers)}
                className={`w-full text-left px-4 py-3 hover:bg-gray-50 ${
                  user.id === currentUser.id ? 'bg-green-50 text-green-700' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-sm">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                    <div className="text-xs text-gray-400 capitalize">
                      {user.role === 'distributor' ? `${userType} Group` : 'Administrator'}
                    </div>
                  </div>
                  {user.id === currentUser.id && (
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

