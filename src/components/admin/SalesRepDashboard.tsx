import React, { useState, useEffect } from 'react';
import { 
  UserIcon, 
  CalendarIcon, 
  ChartBarIcon, 
  DocumentTextIcon, 
  BellIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';
import type { SalesRep, LeaveRequest, LeaveBalance, LeaveNotification } from '@/types/sales';
import LeaveApplicationForm from '../admin/LeaveApplicationForm';
import SuggestionSubmissionForm from './SuggestionSubmissionForm'
import SalesReportSubmissionForm from './SalesReportSubmissionForm'

interface SalesRepDashboardProps {
  salesRepId: string;
}

export default function SalesRepDashboard({ salesRepId }: SalesRepDashboardProps) {
  const [salesRep, setSalesRep] = useState<SalesRep | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'leave-application' | 'leave-history' | 'notifications' | 'suggestions' | 'sales-report'>('overview');
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [notifications, setNotifications] = useState<LeaveNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLeaveForm, setShowLeaveForm] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [salesRepId]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch sales rep data
      const repResponse = await fetch(`/api/admin/sales/reps/${salesRepId}`);
      if (repResponse.ok) {
        const repData = await repResponse.json();
        setSalesRep(repData.data);
      }

      // Fetch leave requests
      const requestsResponse = await fetch(`/api/admin/leave-requests?salesRepId=${salesRepId}`);
      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json();
        setLeaveRequests(requestsData.data || []);
      }

      // Fetch leave balances
      const balancesResponse = await fetch(`/api/admin/leave-balances?salesRepId=${salesRepId}`);
      if (balancesResponse.ok) {
        const balancesData = await balancesResponse.json();
        setLeaveBalances(balancesData.data || []);
      }

      // Fetch notifications
      const notificationsResponse = await fetch(`/api/admin/leave-notifications?salesRepId=${salesRepId}`);
      if (notificationsResponse.ok) {
        const notificationsData = await notificationsResponse.json();
        setNotifications(notificationsData.data || []);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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

  const unreadNotifications = notifications.filter(n => !n.isRead).length;
  const pendingRequests = leaveRequests.filter(r => r.status === 'pending').length;

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'leave-application', name: 'Apply for Leave', icon: CalendarIcon },
    { id: 'leave-history', name: 'Leave History', icon: DocumentTextIcon },
    { id: 'suggestions', name: 'Submit Suggestion', icon: LightBulbIcon },
    { id: 'sales-report', name: 'Submit Sales Report', icon: DocumentTextIcon },
    { id: 'notifications', name: `Notifications${unreadNotifications > 0 ? ` (${unreadNotifications})` : ''}`, icon: BellIcon }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center">
          <UserIcon className="h-12 w-12 mr-4" />
          <div>
            <h2 className="text-2xl font-bold">
              Welcome, {salesRep?.firstName} {salesRep?.lastName}
            </h2>
            <p className="text-blue-100">Sales Representative Dashboard</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <CalendarIcon className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{leaveBalances.reduce((sum, b) => sum + b.remainingDays, 0)}</h3>
              <p className="text-sm text-gray-600">Days Remaining</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <ClockIcon className="h-8 w-8 text-yellow-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{pendingRequests}</h3>
              <p className="text-sm text-gray-600">Pending Requests</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {leaveRequests.filter(r => r.status === 'approved').length}
              </h3>
              <p className="text-sm text-gray-600">Approved Requests</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <BellIcon className="h-8 w-8 text-purple-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">{unreadNotifications}</h3>
              <p className="text-sm text-gray-600">New Notifications</p>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Balance Summary */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Leave Balance Summary</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {leaveBalances.map(balance => (
            <div key={balance.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-900">
                  {balance.leaveType?.name}
                </span>
                <span className="text-xs text-gray-500">
                  {balance.year}
                </span>
              </div>
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {balance.remainingDays}
              </div>
              <div className="text-xs text-gray-600 mb-2">
                of {balance.allocatedDays} days remaining
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full" 
                  style={{ width: `${(balance.remainingDays / balance.allocatedDays) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Leave Requests */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Leave Requests</h3>
          <button
            onClick={() => setActiveTab('leave-application')}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            Apply for Leave
          </button>
        </div>
        <div className="space-y-3">
          {leaveRequests.slice(0, 5).map(request => (
            <div key={request.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                {getStatusIcon(request.status)}
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {request.leaveType?.name}
                  </div>
                  <div className="text-xs text-gray-600">
                    {formatDate(request.startDate)} - {formatDate(request.endDate)} ({request.totalDays} days)
                  </div>
                </div>
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(request.status)}`}>
                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
              </span>
            </div>
          ))}
          {leaveRequests.length === 0 && (
            <p className="text-center text-gray-500 py-4">No leave requests found</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderLeaveHistory = () => (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Leave Request History</h3>
      <div className="space-y-4">
        {leaveRequests.map(request => (
          <div key={request.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  {getStatusIcon(request.status)}
                  <span className="font-medium text-gray-900">
                    {request.leaveType?.name}
                  </span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(request.status)}`}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </span>
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Dates:</span> {formatDate(request.startDate)} - {formatDate(request.endDate)}
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Duration:</span> {request.totalDays} days
                </div>
                {request.reason && (
                  <div className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Reason:</span> {request.reason}
                  </div>
                )}
                <div className="text-xs text-gray-500">
                  Requested: {formatDate(request.requestedAt)}
                  {request.reviewedAt && (
                    <span className="ml-4">Reviewed: {formatDate(request.reviewedAt)}</span>
                  )}
                </div>
                {request.adminComments && (
                  <div className="mt-2 p-2 bg-gray-100 rounded text-sm">
                    <span className="font-medium">Admin Comments:</span> {request.adminComments}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {leaveRequests.length === 0 && (
          <p className="text-center text-gray-500 py-8">No leave requests found</p>
        )}
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Notifications</h3>
      <div className="space-y-3">
        {notifications.map(notification => (
          <div 
            key={notification.id} 
            className={`p-4 border rounded-lg ${notification.isRead ? 'border-gray-200 bg-white' : 'border-blue-200 bg-blue-50'}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900 mb-1">
                  {notification.title}
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  {notification.message}
                </div>
                <div className="text-xs text-gray-500">
                  {formatDate(notification.createdAt)}
                </div>
              </div>
              {!notification.isRead && (
                <div className="ml-2">
                  <span className="inline-block w-2 h-2 bg-blue-500 rounded-full"></span>
                </div>
              )}
            </div>
          </div>
        ))}
        {notifications.length === 0 && (
          <p className="text-center text-gray-500 py-8">No notifications found</p>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
        <p className="text-gray-600 mt-2">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Sales Rep Dashboard</h1>
          <p className="text-gray-600">Manage your leave requests and view your dashboard</p>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6">
          <nav className="flex space-x-1 bg-white rounded-lg shadow p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'leave-application' && (
          <LeaveApplicationForm 
            salesRepId={salesRepId}
            onSuccess={() => {
              fetchDashboardData();
              setActiveTab('leave-history');
            }}
          />
        )}
        {activeTab === 'leave-history' && renderLeaveHistory()}
        {activeTab === 'suggestions' && (
          <SuggestionSubmissionForm 
            salesRepId={salesRepId}
            salesRepName={salesRep ? `${salesRep.firstName} ${salesRep.lastName}` : 'Sales Rep'}
            onSuccess={() => {
              // Optional: redirect to a success message or stay on form
            }}
          />
        )}
        {activeTab === 'sales-report' && (
          <SalesReportSubmissionForm 
            salesRepId={salesRepId}
            salesRepName={salesRep ? `${salesRep.firstName} ${salesRep.lastName}` : 'Sales Rep'}
            onReportSubmitted={() => {
              // Optional: show success message or refresh data
            }}
          />
        )}
        {activeTab === 'notifications' && renderNotifications()}
      </div>
    </div>
  );
}