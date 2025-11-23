'use client'

import { useState } from 'react'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'
import { mockOrders, currentUser } from '@/lib/mockData'
import { SupportIssueType } from '@/types/support'

interface CreateTicketFormProps {
  onBack: () => void;
}

export default function CreateTicketForm({ onBack }: CreateTicketFormProps) {
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [issueType, setIssueType] = useState<SupportIssueType>('Order Issue')
  const [relatedOrderId, setRelatedOrderId] = useState<string | undefined>(undefined)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const userOrders = mockOrders.filter(order => order.distributorId === currentUser.distributorId)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject || !description) {
      alert('Please fill out all required fields.')
      return
    }
    setIsSubmitting(true)
    // In a real app, you would send this data to your backend
    console.log({
      distributorId: currentUser.distributorId,
      subject,
      description,
      issueType,
      relatedOrderId,
    })
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmitSuccess(true)
    }, 1000)
  }

  if (submitSuccess) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <h2 className="text-xl font-semibold text-green-700">Ticket Submitted Successfully!</h2>
        <p className="mt-2 text-gray-600">Our support team will get back to you shortly. You can view your ticket in the history section.</p>
        <button
          onClick={onBack}
          className="mt-6 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Support Center
        </button>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <button onClick={onBack} className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 mb-4">
        <ArrowLeftIcon className="w-4 h-4 mr-2" />
        Back
      </button>
      <h2 className="text-xl font-semibold text-gray-900">Create a New Support Ticket</h2>
      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div>
          <label htmlFor="issueType" className="block text-sm font-medium text-gray-700">
            Issue Type <span className="text-red-500">*</span>
          </label>
          <select
            id="issueType"
            name="issueType"
            value={issueType}
            onChange={(e) => setIssueType(e.target.value as SupportIssueType)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
          >
            <option>Order Issue</option>
            <option>Product Question</option>
            <option>Technical Problem</option>
            <option>Return Request</option>
          </select>
        </div>

        {issueType === 'Order Issue' && userOrders.length > 0 && (
          <div>
            <label htmlFor="relatedOrder" className="block text-sm font-medium text-gray-700">
              Related Order (Optional)
            </label>
            <select
              id="relatedOrder"
              name="relatedOrder"
              value={relatedOrderId}
              onChange={(e) => setRelatedOrderId(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
            >
              <option value="">Select an order...</option>
              {userOrders.map(order => (
                <option key={order.id} value={order.id}>
                  {order.id} - {new Date(order.orderDate).toLocaleDateString()} - {order.items.length} items
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
            Subject <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="subject"
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
          ></textarea>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </div>
      </form>
    </div>
  )
}


