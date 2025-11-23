import React, { useState, useEffect } from 'react';
import { 
  LightBulbIcon,
  EyeSlashIcon,
  EyeIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  FunnelIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  CogIcon,
  ExclamationTriangleIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import type { Suggestion, SuggestionsFilter, UpdateSuggestionData, SuggestionCategory } from '@/types/sales';

interface AdminSuggestionsViewProps {
  adminId: string;
  adminName: string;
}

export default function AdminSuggestionsView({ adminId, adminName }: AdminSuggestionsViewProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState<Suggestion[]>([]);
  const [categories, setCategories] = useState<SuggestionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedSuggestion, setSelectedSuggestion] = useState<Suggestion | null>(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [adminResponse, setAdminResponse] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Filter states
  const [filters, setFilters] = useState<SuggestionsFilter>({
    status: 'pending'
  });
  const [showFilters, setShowFilters] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    submitted: 0,
    reviewed: 0,
    inProgress: 0,
    implemented: 0,
    rejected: 0,
    anonymous: 0,
    named: 0
  });

  useEffect(() => {
    fetchSuggestions();
    fetchCategories();
  }, [filters]);

  useEffect(() => {
    applyFilters();
    calculateStats();
  }, [suggestions]);

  const fetchSuggestions = async () => {
    try {
      setLoading(true);
      
      const queryParams = new URLSearchParams();
      if (filters.status && filters.status !== 'all') queryParams.append('status', filters.status);
      if (filters.category && filters.category !== 'all') queryParams.append('category', filters.category);
      if (filters.isAnonymous !== undefined) queryParams.append('isAnonymous', filters.isAnonymous.toString());
      if (filters.priority && filters.priority !== 'all') queryParams.append('priority', filters.priority);
      if (filters.startDate) queryParams.append('startDate', filters.startDate);
      if (filters.endDate) queryParams.append('endDate', filters.endDate);

      const response = await fetch(`/api/admin/suggestions?${queryParams.toString()}`);
      const result = await response.json();

      if (result.success) {
        setSuggestions(result.data);
        setError('');
      } else {
        setError(result.error || 'Failed to fetch suggestions');
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/admin/suggestion-categories');
      const result = await response.json();
      if (result.success) {
        setCategories(result.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...suggestions];

    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter(suggestion => suggestion.status === filters.status);
    }

    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(suggestion => suggestion.categoryId === filters.category);
    }

    if (filters.isAnonymous !== undefined) {
      filtered = filtered.filter(suggestion => suggestion.isAnonymous === filters.isAnonymous);
    }

    if (filters.priority && filters.priority !== 'all') {
      filtered = filtered.filter(suggestion => suggestion.priority === filters.priority);
    }

    setFilteredSuggestions(filtered);
  };

  const calculateStats = () => {
    const newStats = {
      total: suggestions.length,
      submitted: suggestions.filter(s => s.status === 'pending' || s.status === 'submitted').length,
      reviewed: suggestions.filter(s => s.status === 'reviewed').length,
      inProgress: suggestions.filter(s => s.status === 'in-progress').length,
      implemented: suggestions.filter(s => s.status === 'implemented').length,
      rejected: suggestions.filter(s => s.status === 'rejected').length,
      anonymous: suggestions.filter(s => s.isAnonymous).length,
      named: suggestions.filter(s => !s.isAnonymous).length
    };
    setStats(newStats);
  };

  const handleResponseSuggestion = (suggestion: Suggestion) => {
    setSelectedSuggestion(suggestion);
    setAdminResponse(suggestion.response || '');
    setShowResponseModal(true);
  };

  const handleUpdateStatus = async (suggestionId: string, status: string, response?: string) => {
    setActionLoading(true);
    setError('');
    setSuccess('');

    try {
      const updateData: UpdateSuggestionData = {
        status: status as any,
        adminResponse: response,
        respondedBy: adminName
      };

      const apiResponse = await fetch(`/api/admin/suggestions/${suggestionId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const result = await apiResponse.json();

      if (result.success) {
        setSuccess(`Suggestion ${status} successfully!`);
        setShowResponseModal(false);
        setSelectedSuggestion(null);
        setAdminResponse('');
        
        // Refresh the list
        fetchSuggestions();
      } else {
        setError(result.error || `Failed to ${status} suggestion`);
      }
    } catch (error) {
      console.error(`Error updating suggestion:`, error);
      setError('An unexpected error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
      case 'submitted':
        return <ClockIcon className="h-5 w-5 text-blue-500" />;
      case 'reviewed':
        return <CheckCircleIcon className="h-5 w-5 text-purple-500" />;
      case 'in-progress':
        return <CogIcon className="h-5 w-5 text-yellow-500" />;
      case 'implemented':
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
      case 'submitted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'reviewed':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'implemented':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Suggestion Box Management</h2>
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
          onClick={() => setFilters(prev => ({ ...prev, status: undefined, isAnonymous: undefined }))}
          className={`bg-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg hover:scale-105 ${
            !filters.status && filters.isAnonymous === undefined ? 'ring-2 ring-blue-500' : ''
          }`}
        >
          <div className="flex items-center">
            <LightBulbIcon className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{stats.total}</h3>
              <p className="text-sm text-gray-600">Total Suggestions</p>
            </div>
          </div>
        </button>
        
        <button
          onClick={() => setFilters(prev => ({ ...prev, status: 'pending', isAnonymous: undefined }))}
          className={`bg-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg hover:scale-105 ${
            filters.status === 'pending' ? 'ring-2 ring-yellow-500' : ''
          }`}
        >
          <div className="flex items-center">
            <ClockIcon className="h-8 w-8 text-yellow-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{stats.submitted}</h3>
              <p className="text-sm text-gray-600">Pending Review</p>
            </div>
          </div>
        </button>
        
        <button
          onClick={() => setFilters(prev => ({ ...prev, status: 'implemented', isAnonymous: undefined }))}
          className={`bg-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg hover:scale-105 ${
            filters.status === 'implemented' ? 'ring-2 ring-green-500' : ''
          }`}
        >
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{stats.implemented}</h3>
              <p className="text-sm text-gray-600">Implemented</p>
            </div>
          </div>
        </button>
        
        <button
          onClick={() => setFilters(prev => ({ ...prev, status: undefined, isAnonymous: true }))}
          className={`bg-white rounded-lg shadow p-6 text-left transition-all hover:shadow-lg hover:scale-105 ${
            filters.isAnonymous === true ? 'ring-2 ring-purple-500' : ''
          }`}
        >
          <div className="flex items-center">
            <EyeSlashIcon className="h-8 w-8 text-purple-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{stats.anonymous}</h3>
              <p className="text-sm text-gray-600">Anonymous</p>
            </div>
          </div>
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Filter Suggestions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filters.status || 'all'}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value === 'all' ? undefined : e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="in-progress">In Progress</option>
                <option value="implemented">Implemented</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={filters.category || 'all'}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value === 'all' ? undefined : e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category.id} value={category.name}>{category.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <select
                value={filters.priority || 'all'}
                onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value === 'all' ? undefined : e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Submission Type</label>
              <select
                value={filters.isAnonymous === undefined ? 'all' : filters.isAnonymous ? 'anonymous' : 'named'}
                onChange={(e) => setFilters(prev => ({ 
                  ...prev, 
                  isAnonymous: e.target.value === 'all' ? undefined : e.target.value === 'anonymous' 
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="named">Named</option>
                <option value="anonymous">Anonymous</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date From</label>
              <input
                type="date"
                value={filters.startDate || ''}
                onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value || undefined }))}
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

      {/* Suggestions List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Suggestions ({filteredSuggestions.length})
          </h3>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading suggestions...</p>
          </div>
        ) : filteredSuggestions.length === 0 ? (
          <div className="p-8 text-center">
            <LightBulbIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No suggestions found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredSuggestions.map((suggestion) => (
              <div key={suggestion.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      {getStatusIcon(suggestion.status)}
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(suggestion.status)}`}>
                        {suggestion.status.charAt(0).toUpperCase() + suggestion.status.slice(1)}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded ${getPriorityColor(suggestion.priority)}`}>
                        {suggestion.priority.toUpperCase()} Priority
                      </span>
                      {suggestion.categoryName && (
                        <span className="text-sm text-gray-600">{suggestion.categoryName}</span>
                      )}
                    </div>

                    <div className="mb-2">
                      <h4 className="text-base font-semibold text-gray-900">{suggestion.title}</h4>
                    </div>

                    <div className="mb-3">
                      <p className="text-gray-700 leading-relaxed line-clamp-2">{suggestion.description}</p>
                    </div>

                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center">
                        {suggestion.isAnonymous ? (
                          <>
                            <EyeSlashIcon className="h-4 w-4 mr-1" />
                            <span className="font-medium text-purple-600">Anonymous</span>
                          </>
                        ) : (
                          <>
                            <UserIcon className="h-4 w-4 mr-1" />
                            <span className="font-medium">{suggestion.submitterName || 'Unknown'}</span>
                          </>
                        )}
                      </div>
                      {suggestion.regionName && (
                        <div className="flex items-center">
                          <span className="text-gray-500">• {suggestion.regionName}</span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        <span>{formatDate(suggestion.createdAt)}</span>
                      </div>
                    </div>

                    {suggestion.response && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-start">
                          <ChatBubbleLeftRightIcon className="h-4 w-4 text-blue-500 mr-2 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-blue-900 mb-1">Admin Response:</p>
                            <p className="text-sm text-blue-800 whitespace-pre-wrap">{suggestion.response}</p>
                            {suggestion.responderName && suggestion.respondedAt && (
                              <p className="text-xs text-blue-600 mt-1">
                                By {suggestion.responderName} on {formatDate(suggestion.respondedAt)}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end space-y-2 ml-4">
                    <button
                      onClick={() => handleResponseSuggestion(suggestion)}
                      className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-100 border border-blue-300 rounded hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-1"
                    >
                      <EyeIcon className="h-4 w-4" />
                      View & Respond
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Response Modal */}
      {showResponseModal && selectedSuggestion && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative mx-auto border max-w-3xl w-full shadow-lg rounded-lg bg-white">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  Suggestion Details
                </h3>
                <button
                  onClick={() => {
                    setShowResponseModal(false);
                    setSelectedSuggestion(null);
                    setAdminResponse('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
              
              {/* Suggestion Details */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(selectedSuggestion.status)}`}>
                      {getStatusIcon(selectedSuggestion.status)}
                      <span className="ml-2">{selectedSuggestion.status.charAt(0).toUpperCase() + selectedSuggestion.status.slice(1)}</span>
                    </span>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded ${getPriorityColor(selectedSuggestion.priority)}`}>
                      {selectedSuggestion.priority.toUpperCase()}
                    </span>
                  </div>
                  {selectedSuggestion.isAnonymous && (
                    <span className="flex items-center text-sm text-purple-600 font-medium">
                      <EyeSlashIcon className="h-4 w-4 mr-1" />
                      Anonymous
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Submitted By</p>
                    <p className="text-sm font-medium text-gray-900">{selectedSuggestion.submitterName || 'Anonymous'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Category</p>
                    <p className="text-sm font-medium text-gray-900">{selectedSuggestion.categoryName || 'Uncategorized'}</p>
                  </div>
                </div>

                {selectedSuggestion.regionName && (
                  <div>
                    <p className="text-xs text-gray-500">Region</p>
                    <p className="text-sm font-medium text-gray-900">{selectedSuggestion.regionName}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-gray-500 mb-1">Title</p>
                  <p className="text-base font-semibold text-gray-900">{selectedSuggestion.title}</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-1">Description</p>
                  <div className="text-sm text-gray-700 bg-white p-3 rounded border border-gray-200 whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {selectedSuggestion.description}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Submitted On</p>
                  <p className="text-sm font-medium text-gray-900">{formatDate(selectedSuggestion.createdAt)}</p>
                </div>

                {selectedSuggestion.response && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Previous Response</p>
                    <div className="text-sm text-gray-700 bg-blue-50 p-3 rounded border border-blue-200 whitespace-pre-wrap">
                      {selectedSuggestion.response}
                      {selectedSuggestion.responderName && selectedSuggestion.respondedAt && (
                        <p className="text-xs text-blue-600 mt-2">
                          By {selectedSuggestion.responderName} on {formatDate(selectedSuggestion.respondedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Validity Assessment */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Quick Assessment
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => {
                      setAdminResponse('This suggestion is valid and will be considered for implementation.');
                      handleUpdateStatus(selectedSuggestion.id, 'reviewed', 'This suggestion is valid and will be considered for implementation.');
                    }}
                    disabled={actionLoading}
                    className="px-4 py-3 text-sm font-medium text-green-700 bg-green-50 border-2 border-green-200 rounded-lg hover:bg-green-100 disabled:opacity-50 flex flex-col items-center gap-1"
                  >
                    <CheckCircleIcon className="h-5 w-5" />
                    Valid
                  </button>
                  <button
                    onClick={() => {
                      setAdminResponse('Thank you for your suggestion. We will consider this for future improvements.');
                      handleUpdateStatus(selectedSuggestion.id, 'reviewed', 'Thank you for your suggestion. We will consider this for future improvements.');
                    }}
                    disabled={actionLoading}
                    className="px-4 py-3 text-sm font-medium text-blue-700 bg-blue-50 border-2 border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 flex flex-col items-center gap-1"
                  >
                    <ClockIcon className="h-5 w-5" />
                    To Be Considered
                  </button>
                  <button
                    onClick={() => {
                      setAdminResponse('Thank you for your feedback. However, this suggestion cannot be implemented at this time.');
                      handleUpdateStatus(selectedSuggestion.id, 'rejected', 'Thank you for your feedback. However, this suggestion cannot be implemented at this time.');
                    }}
                    disabled={actionLoading}
                    className="px-4 py-3 text-sm font-medium text-red-700 bg-red-50 border-2 border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50 flex flex-col items-center gap-1"
                  >
                    <XCircleIcon className="h-5 w-5" />
                    Not Valid
                  </button>
                </div>
              </div>

              {/* Custom Response */}
              <div className="mb-4 pt-4 border-t border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Admin Response (Optional)
                </label>
                <textarea
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  rows={3}
                  placeholder="Add a custom message or use the quick assessment buttons above..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Advanced Status Updates */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Advanced Status Update
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedSuggestion.id, 'reviewed', adminResponse)}
                    disabled={actionLoading}
                    className="px-3 py-2 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-md hover:bg-purple-100 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                    Reviewed
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedSuggestion.id, 'in-progress', adminResponse)}
                    disabled={actionLoading}
                    className="px-3 py-2 text-sm font-medium text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-md hover:bg-yellow-100 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <CogIcon className="h-4 w-4" />
                    In Progress
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedSuggestion.id, 'implemented', adminResponse)}
                    disabled={actionLoading}
                    className="px-3 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-md hover:bg-green-100 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                    Implemented
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedSuggestion.id, 'rejected', adminResponse)}
                    disabled={actionLoading}
                    className="px-3 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <XCircleIcon className="h-4 w-4" />
                    Rejected
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowResponseModal(false);
                    setSelectedSuggestion(null);
                    setAdminResponse('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  disabled={actionLoading}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}