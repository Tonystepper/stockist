'use client'

import Link from 'next/link'
import { ShieldCheckIcon, UserPlusIcon } from '@heroicons/react/24/outline'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Wholesale Distribution Portal
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Welcome to your wholesale distribution platform
          </p>
        </div>

        <div className="bg-white p-8 shadow-xl rounded-lg">
          <div className="space-y-4">
            <Link 
              href="/login"
              className="w-full flex justify-center items-center px-4 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
            >
              <ShieldCheckIcon className="-ml-0.5 mr-2 h-5 w-5" />
              Sign In to Your Account
            </Link>
            
            <Link 
              href="/register"
              className="w-full flex justify-center items-center px-4 py-3 border border-blue-600 text-sm font-medium rounded-md text-blue-600 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
            >
              <UserPlusIcon className="-ml-0.5 mr-2 h-5 w-5" />
              Create Distributor Account
            </Link>
          </div>
          
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Secure wholesale distribution management system
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}