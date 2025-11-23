import React, { useState, useEffect } from 'react';
import { 
  ClockIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  EyeIcon,
  CalendarIcon,
  UserIcon,
  DocumentTextIcon,
  FunnelIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';
import type { LeaveRequest, LeaveRequestsFilter, UpdateLeaveRequestData } from '@/types/sales';

interface LeaveManagementProps {
  adminId: number;
}

export default function LeaveManagement({ adminId }: LeaveManagementProps) {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [reviewModal, setReviewModal] = useState(false);
  const [adminComments, setAdminComments] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Filter states
  const [filters, setFilters] = useState<LeaveRequestsFilter>({
    status: 'pending'
  });
  const [showFilters, setShowFilters] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0
  });

  useEffect(() => {
    fetchLeaveRequests();
  }, [filters]);

  useEffect(() => {
    applyFilters();
    calculateStats();
  }, [leaveRequests]);

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      
      const queryParams = new URLSearchParams();
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.leaveTypeId) queryParams.append('leaveTypeId', filters.leaveTypeId);
      if (filters.startDate) queryParams.append('startDate', filters.startDate);
      if (filters.endDate) queryParams.append('endDate', filters.endDate);
      if (filters.regionId) queryParams.append('regionId', filters.regionId);

      const response = await fetch(`/api/admin/leave-requests?${queryParams.toString()}`);
      const result = await response.json();

      if (result.success) {
        setLeaveRequests(result.data);
        setError('');
      } else {
        setError(result.error || 'Failed to fetch leave requests');
      }
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...leaveRequests];

    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter(req => req.status === filters.status);
    }

    setFilteredRequests(filtered);
  };

  const calculateStats = () => {
    const newStats = {
      pending: leaveRequests.filter(req => req.status === 'pending').length,
      approved: leaveRequests.filter(req => req.status === 'approved').length,
      rejected: leaveRequests.filter(req => req.status === 'rejected').length,
      total: leaveRequests.length
    };
    setStats(newStats);
  };

  const handleReviewRequest = (request: LeaveRequest, action: 'approve' | 'reject') => {
    setSelectedRequest(request);
    setAdminComments('');
    setReviewModal(true);
  };

  const handleSubmitReview = async (action: 'approve' | 'reject' | 'pending') => {
    if (!selectedRequest) return;

    setActionLoading(true);
    setError('');
    setSuccess('');

    try {
      const statusMap = {
        approve: 'approved',
        reject: 'rejected',
        pending: 'pending'
      };

      const updateData: UpdateLeaveRequestData = {
        status: statusMap[action] as 'pending' | 'approved' | 'rejected',
        adminComments: adminComments.trim() || undefined,
        reviewedBy: String(adminId)
      };
      
      console.log('🔵 Frontend sending PATCH request:', { 
        url: `/api/admin/leave-requests/${selectedRequest.id}`,
        updateData 
      });

      const response = await fetch(`/api/admin/leave-requests/${selectedRequest.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();

      if (result.success) {
        const actionText = action === 'pending' ? 'set to pending' : `${action}d`;
        setSuccess(`Leave request ${actionText} successfully!`);
        setReviewModal(false);
        setSelectedRequest(null);
        setAdminComments('');
        
        // Refresh the list
        fetchLeaveRequests();
      } else {
        setError(result.error || `Failed to ${action} leave request`);
      }
    } catch (error) {
      console.error(`Error ${action}ing leave request:`, error);
      setError('An unexpected error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />;
      case 'approved':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityClass = (request: LeaveRequest) => {
    const startDate = new Date(request.startDate);
    const today = new Date();
    const daysDiff = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff <= 3 && request.status === 'pending') {
      return 'border-l-4 border-l-red-500 bg-red-50';
    }
    if (daysDiff <= 7 && request.status === 'pending') {
      return 'border-l-4 border-l-yellow-500 bg-yellow-50';
    }
    return '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          <FunnelIcon className="h-4 w-4 mr-2" />
          Filters
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => setFilters(prev => ({ ...prev, status: 'pending' }))}
          className={`bg-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg hover:scale-105 ${
            filters.status === 'pending' ? 'ring-2 ring-yellow-500' : ''
          }`}
        >
          <div className="flex items-center">
            <ClockIcon className="h-8 w-8 text-yellow-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{stats.pending}</h3>
              <p className="text-sm text-gray-600">Pending</p>
            </div>
          </div>
        </button>
        
        <button
          onClick={() => setFilters(prev => ({ ...prev, status: 'approved' }))}
          className={`bg-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg hover:scale-105 ${
            filters.status === 'approved' ? 'ring-2 ring-green-500' : ''
          }`}
        >
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{stats.approved}</h3>
              <p className="text-sm text-gray-600">Approved</p>
            </div>
          </div>
        </button>
        
        <button
          onClick={() => setFilters(prev => ({ ...prev, status: 'rejected' }))}
          className={`bg-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg hover:scale-105 ${
            filters.status === 'rejected' ? 'ring-2 ring-red-500' : ''
          }`}
        >
          <div className="flex items-center">
            <XCircleIcon className="h-8 w-8 text-red-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{stats.rejected}</h3>
              <p className="text-sm text-gray-600">Rejected</p>
            </div>
          </div>
        </button>
        
        <button
          onClick={() => setFilters(prev => ({ ...prev, status: undefined }))}
          className={`bg-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg hover:scale-105 ${
            !filters.status ? 'ring-2 ring-blue-500' : ''
          }`}
        >
          <div className="flex items-center">
            <DocumentTextIcon className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{stats.total}</h3>
              <p className="text-sm text-gray-600">Total</p>
            </div>
          </div>
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Filter Leave Requests</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filters.status || 'all'}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value === 'all' ? undefined : e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <input
                type="date"
                value={filters.startDate || ''}
                onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value || undefined }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={filters.endDate || ''}
                onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value || undefined }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Error/Success Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <XCircleIcon className="h-5 w-5 text-red-400 mr-2 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <div className="flex">
            <CheckCircleIcon className="h-5 w-5 text-green-400 mr-2 mt-0.5" />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        </div>
      )}

      {/* Leave Requests List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Leave Requests ({filteredRequests.length})
          </h3>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading leave requests...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-8 text-center">
            <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No leave requests found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredRequests.map((request) => (
              <div
                key={request.id}
                className={`p-6 hover:bg-gray-50 ${getPriorityClass(request)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      {getStatusIcon(request.status)}
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(request.status)}`}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {request.leaveType?.name}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <UserIcon className="h-4 w-4 mr-2" />
                        Sales Rep ID: {request.salesRepId}
                      </div>
                      <div className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {formatDate(request.startDate)} - {formatDate(request.endDate)}
                      </div>
                      <div className="flex items-center">
                        <ClockIcon className="h-4 w-4 mr-2" />
                        {request.totalDays} days
                      </div>
                    </div>

                    {request.reason && (
                      <div className="mt-2 text-sm text-gray-700">
                        <span className="font-medium">Reason:</span> {request.reason}
                      </div>
                    )}

                    <div className="mt-2 text-xs text-gray-500">
                      Requested: {formatDate(request.requestedAt)}
                      {request.reviewedAt && (
                        <span className="ml-4">
                          Reviewed: {formatDate(request.reviewedAt)}
                        </span>
                      )}
                    </div>

                    {request.adminComments && (
                      <div className="mt-2 p-2 bg-gray-100 rounded text-sm">
                        <span className="font-medium">Admin Comments:</span> {request.adminComments}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => {
                        setSelectedRequest(request);
                        setAdminComments('');
                        setReviewModal(true);
                      }}
                      className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 border border-blue-300 rounded hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-1"
                    >
                      <EyeIcon className="h-3 w-3" />
                      View/Change Status
                    </button>
                  </div>
                </div>

                {/* Priority indicator */}
                {(() => {
                  const startDate = new Date(request.startDate);
                  const today = new Date();
                  const daysDiff = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                  
                  if (daysDiff <= 3 && request.status === 'pending') {
                    return (
                      <div className="mt-3 flex items-center text-red-600">
                        <ExclamationCircleIcon className="h-4 w-4 mr-1" />
                        <span className="text-xs font-medium">Urgent - Starts in {daysDiff} days</span>
                      </div>
                    );
                  }
                  if (daysDiff <= 7 && request.status === 'pending') {
                    return (
                      <div className="mt-3 flex items-center text-yellow-600">
                        <ExclamationCircleIcon className="h-4 w-4 mr-1" />
                        <span className="text-xs font-medium">Review Soon - Starts in {daysDiff} days</span>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewModal && selectedRequest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative mx-auto border max-w-2xl w-full shadow-lg rounded-lg bg-white">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  Leave Request Details
                </h3>
                <button
                  onClick={() => {
                    setReviewModal(false);
                    setSelectedRequest(null);
                    setAdminComments('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
              
              {/* Status Badge */}
              <div className="mb-4">
                <span className={`inline-flex items-center px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(selectedRequest.status)}`}>
                  {getStatusIcon(selectedRequest.status)}
                  <span className="ml-2">{selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}</span>
                </span>
              </div>

              {/* Application Details */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Application Information</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Sales Rep ID</p>
                    <p className="text-sm font-medium text-gray-900">{selectedRequest.salesRepId}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Leave Type</p>
                    <p className="text-sm font-medium text-gray-900">{selectedRequest.leaveType?.name}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Start Date</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(selectedRequest.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">End Date</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(selectedRequest.endDate)}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Total Duration</p>
                  <p className="text-sm font-medium text-gray-900">{selectedRequest.totalDays} days</p>
                </div>

                {selectedRequest.reason && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Reason</p>
                    <p className="text-sm text-gray-700 bg-white p-3 rounded border border-gray-200">
                      {selectedRequest.reason}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-gray-500">Requested On</p>
                  <p className="text-sm font-medium text-gray-900">{formatDate(selectedRequest.requestedAt)}</p>
                </div>

                {selectedRequest.reviewedAt && (
                  <div>
                    <p className="text-xs text-gray-500">Reviewed On</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(selectedRequest.reviewedAt)}</p>
                  </div>
                )}

                {selectedRequest.adminComments && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Previous Admin Comments</p>
                    <p className="text-sm text-gray-700 bg-yellow-50 p-3 rounded border border-yellow-200">
                      {selectedRequest.adminComments}
                    </p>
                  </div>
                )}
              </div>

              {/* Admin Action Section */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Comments (Optional)
                  {selectedRequest.status !== 'pending' && (
                    <span className="ml-2 text-xs text-gray-500">- Add a comment when changing status</span>
                  )}
                </label>
                <textarea
                  value={adminComments}
                  onChange={(e) => setAdminComments(e.target.value)}
                  rows={3}
                  placeholder="Add any comments for the employee..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-3">
                  {selectedRequest.status !== 'pending' && (
                    <button
                      onClick={() => handleSubmitReview('pending')}
                      disabled={actionLoading}
                      className="px-4 py-2 text-sm font-medium text-white bg-yellow-600 border border-transparent rounded-md hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      title="Return to pending status"
                    >
                      <ClockIcon className="h-4 w-4" />
                      {actionLoading ? 'Processing...' : 'Set as Pending'}
                    </button>
                  )}
                </div>
                
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => {
                      setReviewModal(false);
                      setSelectedRequest(null);
                      setAdminComments('');
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                    disabled={actionLoading}
                  >
                    Cancel
                  </button>
                  
                  {selectedRequest.status !== 'rejected' && (
                    <button
                      onClick={() => handleSubmitReview('reject')}
                      disabled={actionLoading}
                      className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <XCircleIcon className="h-4 w-4" />
                      {actionLoading ? 'Processing...' : selectedRequest.status === 'approved' ? 'Revoke & Reject' : 'Reject'}
                    </button>
                  )}
                  
                  {selectedRequest.status !== 'approved' && (
                    <button
                      onClick={() => handleSubmitReview('approve')}
                      disabled={actionLoading}
                      className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                      {actionLoading ? 'Processing...' : selectedRequest.status === 'rejected' ? 'Reverse & Approve' : 'Approve'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}