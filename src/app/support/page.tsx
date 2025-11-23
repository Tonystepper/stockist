'use client'

import { useState } from 'react'
import { PhoneIcon, TicketIcon, ChatBubbleLeftRightIcon, PlusIcon } from '@heroicons/react/24/outline'
import CreateTicketForm from '@/components/support/CreateTicketForm'
import TicketHistory from '@/components/support/TicketHistory'

type SupportView = 'main' | 'new-ticket' | 'history'

export default function SupportPage() {
  const [view, setView] = useState<SupportView>('main')

  const renderContent = () => {
    switch (view) {
      case 'new-ticket':
        return <CreateTicketForm onBack={() => setView('main')} />
      case 'history':
        return <TicketHistory onBack={() => setView('main')} />
      case 'main':
      default:
        return (
          <>
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <PhoneIcon className="w-6 h-6 mr-3 text-blue-600" />
                Contact Support
              </h2>
              <p className="mt-4 text-gray-600">
                Our wholesale support team is available to assist you.
              </p>
              <div className="mt-4 flex items-center space-x-4 p-4 bg-blue-50 rounded-lg">
                <PhoneIcon className="w-8 h-8 text-blue-700" />
                <div>
                  <p className="text-lg font-semibold text-gray-900">+1 (800) 555-0199</p>
                  <p className="text-sm text-gray-600">
                    Operating Hours: Monday - Friday, 9:00 AM - 5:00 PM (PST)
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                onClick={() => setView('new-ticket')}
                className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center">
                  <PlusIcon className="w-8 h-8 text-green-600 mr-4" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Create a New Support Ticket</h3>
                    <p className="text-gray-600 mt-1">Submit a request for our support team to review.</p>
                  </div>
                </div>
              </button>
              <button
                onClick={() => setView('history')}
                className="bg-white rounded-lg shadow-sm p-6 border border-gray-200 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center">
                  <TicketIcon className="w-8 h-8 text-purple-600 mr-4" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">View Ticket History</h3>
                    <p className="text-gray-600 mt-1">Check the status of your past and current tickets.</p>
                  </div>
                </div>
              </button>
            </div>
          </>
        )
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <ChatBubbleLeftRightIcon className="w-7 h-7 mr-3" />
          Support Center
        </h1>
        <p className="text-gray-600 mt-1">
          Get help with orders, products, or any other questions.
        </p>
      </div>
      {renderContent()}
    </div>
  )
}
