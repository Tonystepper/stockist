'use client'

import { useState } from 'react'
import { ArrowLeftIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/solid'
import { mockSupportTickets, currentUser } from '@/lib/mockData'
import { SupportTicket, TicketComment } from '@/types/support'

interface TicketHistoryProps {
  onBack: () => void;
}

const getStatusColor = (status: SupportTicket['status']) => {
  switch (status) {
    case 'Open':
      return 'bg-green-100 text-green-800'
    case 'In Progress':
      return 'bg-yellow-100 text-yellow-800'
    case 'Closed':
      return 'bg-gray-100 text-gray-800'
  }
}

export default function TicketHistory({ onBack }: TicketHistoryProps) {
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [newComment, setNewComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const userTickets = mockSupportTickets.filter(
    ticket => ticket.distributorId === currentUser.distributorId
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !selectedTicket) return

    setIsSubmitting(true)
    // In a real app, you'd send this to the backend
    const comment: TicketComment = {
      id: `CMT-${Date.now()}`,
      ticketId: selectedTicket.id,
      commenterId: currentUser.id,
      commenterName: currentUser.name,
      content: newComment,
      createdAt: new Date().toISOString(),
    }
    console.log('Adding comment:', comment)

    setTimeout(() => {
      // This is where you would update the state from the backend response
      const updatedTicket = {
        ...selectedTicket,
        comments: [...selectedTicket.comments, comment],
        updatedAt: new Date().toISOString(),
      }
      setSelectedTicket(updatedTicket)
      // You'd also update the main `mockSupportTickets` array here
      const ticketIndex = mockSupportTickets.findIndex(t => t.id === selectedTicket.id)
      if (ticketIndex !== -1) {
        mockSupportTickets[ticketIndex] = updatedTicket
      }
      setNewComment('')
      setIsSubmitting(false)
    }, 500)
  }

  if (selectedTicket) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <button onClick={() => setSelectedTicket(null)} className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Back to Ticket History
        </button>
        <div className="border-b pb-4 mb-4">
          <h2 className="text-xl font-semibold text-gray-900">{selectedTicket.subject}</h2>
          <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
            <span>Ticket ID: {selectedTicket.id}</span>
            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(selectedTicket.status)}`}>
              {selectedTicket.status}
            </span>
            <span>Created: {new Date(selectedTicket.createdAt).toLocaleString()}</span>
          </div>
        </div>
        
        <div className="space-y-4 max-h-96 overflow-y-auto pr-4">
          {selectedTicket.comments.map(comment => (
            <div key={comment.id} className={`flex items-start space-x-3 ${comment.commenterId === currentUser.id ? 'justify-end' : ''}`}>
              <div className={`p-3 rounded-lg ${comment.commenterId === currentUser.id ? 'bg-green-100' : 'bg-gray-100'}`}>
                <p className="text-sm font-semibold">{comment.commenterName}</p>
                <p className="text-sm text-gray-800">{comment.content}</p>
                <p className="text-xs text-gray-500 mt-1 text-right">{new Date(comment.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>

        {selectedTicket.status !== 'Closed' && (
          <form onSubmit={handleAddComment} className="mt-6 border-t pt-4">
            <h3 className="text-lg font-medium text-gray-900">Add a Follow-up Comment</h3>
            <textarea
              rows={4}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="mt-2 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
              placeholder="Type your message here..."
            />
            <div className="mt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !newComment.trim()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
              >
                {isSubmitting ? 'Sending...' : 'Send Reply'}
              </button>
            </div>
          </form>
        )}
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <button onClick={onBack} className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 mb-4">
        <ArrowLeftIcon className="w-4 h-4 mr-2" />
        Back
      </button>
      <h2 className="text-xl font-semibold text-gray-900">Your Support Tickets</h2>
      <div className="mt-4 space-y-3">
        {userTickets.map(ticket => (
          <div key={ticket.id} className="border border-gray-200 rounded-lg">
            <button
              onClick={() => setSelectedTicket(ticket)}
              className="w-full text-left p-4 flex justify-between items-center"
            >
              <div>
                <p className="font-semibold text-gray-800">{ticket.subject}</p>
                <p className="text-sm text-gray-500">
                  #{ticket.id} &bull; Last updated: {new Date(ticket.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
                  {ticket.status}
                </span>
                <ChevronDownIcon className="w-5 h-5 text-gray-400" />
              </div>
            </button>
          </div>
        ))}
        {userTickets.length === 0 && (
          <p className="text-gray-500 text-center py-8">You have no support tickets.</p>
        )}
      </div>
    </div>
  )
}


