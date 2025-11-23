'use client'

import { useState, useMemo } from 'react'
import {
  TicketIcon,
  UserCircleIcon,
  ClockIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline'
import { mockSupportTickets, distributors } from '@/lib/mockData'
import { SupportTicket, TicketComment } from '@/types/support'

type SortKey = 'date' | 'status' | 'distributor'
type FilterStatus = 'All' | 'Open' | 'In Progress' | 'Closed'

export default function SupportDesk() {
  const [tickets, setTickets] = useState<SupportTicket[]>(mockSupportTickets)
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>('date')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('Open')
  const [searchQuery, setSearchQuery] = useState('')
  const [newComment, setNewComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const getDistributorName = (distributorId: string) => {
    return distributors.find(d => d.id === distributorId)?.company || 'Unknown Distributor'
  }

  const filteredAndSortedTickets = useMemo(() => {
    let filtered = tickets
    if (filterStatus !== 'All') {
      filtered = filtered.filter(t => t.status === filterStatus)
    }
    if (searchQuery) {
      filtered = filtered.filter(t => 
        t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        getDistributorName(t.distributorId).toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    return [...filtered].sort((a, b) => {
      if (sortKey === 'date') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
      // Add other sort logic if needed
      return 0
    })
  }, [tickets, filterStatus, searchQuery, sortKey])

  const handleUpdateStatus = (ticketId: string, status: SupportTicket['status']) => {
    const updatedTickets = tickets.map(t => 
      t.id === ticketId ? { ...t, status, updatedAt: new Date().toISOString() } : t
    )
    setTickets(updatedTickets)
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket(prev => prev ? { ...prev, status, updatedAt: new Date().toISOString() } : null)
    }
  }

  const handleAssignTicket = (ticketId: string, agentId: string) => {
    const updatedTickets = tickets.map(t => 
      t.id === ticketId ? { ...t, assignedTo: agentId, updatedAt: new Date().toISOString() } : t
    )
    setTickets(updatedTickets)
     if (selectedTicket?.id === ticketId) {
      setSelectedTicket(prev => prev ? { ...prev, assignedTo: agentId, updatedAt: new Date().toISOString() } : null)
    }
  }
  
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !selectedTicket) return

    setIsSubmitting(true)
    const comment: TicketComment = {
      id: `CMT-ADMIN-${Date.now()}`,
      ticketId: selectedTicket.id,
      commenterId: 'admin-user', // Replace with actual admin user ID
      commenterName: 'Support Team',
      content: newComment,
      createdAt: new Date().toISOString(),
    }

    setTimeout(() => {
      const updatedTicket = {
        ...selectedTicket,
        comments: [...selectedTicket.comments, comment],
        updatedAt: new Date().toISOString(),
        status: 'In Progress' as 'In Progress',
      }
      const updatedTickets = tickets.map(t => t.id === selectedTicket.id ? updatedTicket : t)
      setTickets(updatedTickets)
      setSelectedTicket(updatedTicket)
      setNewComment('')
      setIsSubmitting(false)
    }, 500)
  }

  if (selectedTicket) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <button onClick={() => setSelectedTicket(null)} className="text-sm font-medium text-gray-600 hover:text-gray-900 mb-4">
          &larr; Back to Ticket Queue
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-gray-900">{selectedTicket.subject}</h2>
            <div className="mt-4 space-y-4 max-h-[60vh] overflow-y-auto pr-4 border-t pt-4">
              {selectedTicket.comments.map(comment => (
                <div key={comment.id} className={`flex items-start space-x-3 ${comment.commenterId.startsWith('admin') ? 'justify-end' : ''}`}>
                  <div className={`p-3 rounded-lg max-w-lg ${comment.commenterId.startsWith('admin') ? 'bg-green-100' : 'bg-gray-100'}`}>
                    <p className="text-sm font-semibold">{comment.commenterName}</p>
                    <p className="text-sm text-gray-800 whitespace-pre-wrap">{comment.content}</p>
                    <p className="text-xs text-gray-500 mt-1 text-right">{new Date(comment.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddComment} className="mt-6 border-t pt-4">
              <h3 className="text-lg font-medium text-gray-900">Respond to Ticket</h3>
              <textarea
                rows={5}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="mt-2 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                placeholder="Type your response here..."
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting || !newComment.trim()}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400"
                >
                  {isSubmitting ? 'Sending...' : 'Send Response'}
                </button>
              </div>
            </form>
          </div>
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900">Ticket Details</h3>
              <p className="text-sm mt-2"><strong>ID:</strong> {selectedTicket.id}</p>
              <p className="text-sm"><strong>Status:</strong> {selectedTicket.status}</p>
              <p className="text-sm"><strong>Distributor:</strong> {getDistributorName(selectedTicket.distributorId)}</p>
              <p className="text-sm"><strong>Issue Type:</strong> {selectedTicket.issueType}</p>
              {selectedTicket.relatedOrderId && <p className="text-sm"><strong>Order ID:</strong> {selectedTicket.relatedOrderId}</p>}
              <p className="text-sm"><strong>Created:</strong> {new Date(selectedTicket.createdAt).toLocaleString()}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900">Actions</h3>
              <div className="mt-2 space-y-2">
                <div>
                  <label className="text-sm font-medium">Update Status</label>
                  <select 
                    value={selectedTicket.status}
                    onChange={(e) => handleUpdateStatus(selectedTicket.id, e.target.value as SupportTicket['status'])}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                  >
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Closed</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Assign To</label>
                  <select 
                    value={selectedTicket.assignedTo || ''}
                    onChange={(e) => handleAssignTicket(selectedTicket.id, e.target.value)}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                  >
                    <option value="">Unassigned</option>
                    <option value="agent-001">Alex Ray</option>
                    <option value="agent-002">Jane Doe</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <TicketIcon className="w-7 h-7 mr-3" />
          Support Desk
        </h1>
        <p className="text-gray-600 mt-1">Manage and respond to distributor support tickets.</p>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="text-sm font-medium mr-2">Status:</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                className="border-gray-300 rounded-lg"
              >
                <option>All</option>
                <option>Open</option>
                <option>In Progress</option>
                <option>Closed</option>
              </select>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Distributor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAndSortedTickets.map(ticket => (
                <tr key={ticket.id} onClick={() => setSelectedTicket(ticket)} className="hover:bg-gray-50 cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{ticket.subject}</div>
                    <div className="text-sm text-gray-500">{ticket.id}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{getDistributorName(ticket.distributorId)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      ticket.status === 'Open' ? 'bg-green-100 text-green-800' :
                      ticket.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {ticket.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(ticket.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{ticket.assignedTo || 'Unassigned'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}


