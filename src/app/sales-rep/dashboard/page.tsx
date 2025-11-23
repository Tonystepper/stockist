'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ClockIcon,
  DocumentTextIcon,
  ChartBarIcon,
  BellIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  ArrowRightOnRectangleIcon,
  CalendarIcon,
  UserIcon,
  SpeakerWaveIcon,
  UserGroupIcon,
  MapPinIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline'
import { SalesRepDashboard, SalesTask, SalesReport, Announcement } from '@/types/sales'
import ReportSubmissionForm from '@/components/sales-rep/ReportSubmissionForm'
import LeaveApplicationForm from '@/components/sales-rep/LeaveApplicationForm'
import SuggestionBox from '@/components/sales-rep/SuggestionBox'

export default function SalesRepDashboardPage() {
  const router = useRouter()
  const [dashboard, setDashboard] = useState<SalesRepDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'reports' | 'announcements' | 'leave' | 'suggestions' | 'content'>('overview')
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [showReportForm, setShowReportForm] = useState(false)
  const [showLeaveForm, setShowLeaveForm] = useState(false)
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [announcementsLoading, setAnnouncementsLoading] = useState(false)
  const [reports, setReports] = useState<any[]>([])
  const [reportsLoading, setReportsLoading] = useState(false)
  const [reportConfig, setReportConfig] = useState<any>(null)
  const [leaveRequests, setLeaveRequests] = useState<any[]>([])
  const [leaveLoading, setLeaveLoading] = useState(false)

  // This would typically come from authentication context
  const [salesRepId, setSalesRepId] = useState<string | null>(null)

  useEffect(() => {
    // In a real app, get this from authentication context
    const storedUser = localStorage.getItem('currentUser')
    if (!storedUser) {
      router.push('/login')
      return
    }
    
    try {
      const user = JSON.parse(storedUser)
      // Get sales rep ID from user ID
      getSalesRepId(user.id)
    } catch (error) {
      console.error('Error parsing user data:', error)
      router.push('/login')
    }
  }, [router])

  const getSalesRepId = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/sales/reps?userId=${userId}`)
      if (response.ok) {
        const result = await response.json()
        if (Array.isArray(result) && result.length > 0) {
          const salesRepId = result[0].id.toString()
          setSalesRepId(salesRepId)
          localStorage.setItem('salesRepId', salesRepId)
          fetchDashboard(salesRepId)
        } else {
          console.error('Sales rep not found for user ID:', userId)
          router.push('/login')
        }
      } else {
        console.error('Failed to fetch sales rep data')
        router.push('/login')
      }
    } catch (error) {
      console.error('Error fetching sales rep ID:', error)
      router.push('/login')
    }
  }

  const fetchDashboard = async (repId: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/sales-rep/${repId}/dashboard`)
      if (response.ok) {
        const data = await response.json()
        setDashboard(data)
      } else {
        console.error('Failed to fetch dashboard')
        // Redirect to login if unauthorized
        if (response.status === 401 || response.status === 404) {
          router.push('/login')
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAnnouncements = async (repId: string) => {
    setAnnouncementsLoading(true)
    try {
      const response = await fetch(`/api/sales-rep/${repId}/announcements`)
      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          setAnnouncements(result.data)
        }
      } else {
        console.error('Failed to fetch announcements')
      }
    } catch (error) {
      console.error('Error fetching announcements:', error)
    } finally {
      setAnnouncementsLoading(false)
    }
  }

  const fetchReports = async (repId: string) => {
    setReportsLoading(true)
    try {
      const response = await fetch(`/api/sales-rep/${repId}/reports`)
      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          setReports(result.data)
        }
      } else {
        console.error('Failed to fetch reports')
      }
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setReportsLoading(false)
    }
  }

  const fetchReportConfig = async () => {
    try {
      const response = await fetch('/api/admin/sales-report-config')
      if (response.ok) {
        const config = await response.json()
        setReportConfig(config)
      }
    } catch (error) {
      console.error('Error fetching report config:', error)
    }
  }

  const fetchLeaveRequests = async (repId: string) => {
    setLeaveLoading(true)
    try {
      const response = await fetch(`/api/admin/leave-requests?salesRepId=${repId}`)
      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          setLeaveRequests(result.data)
        }
      } else {
        console.error('Failed to fetch leave requests')
      }
    } catch (error) {
      console.error('Error fetching leave requests:', error)
    } finally {
      setLeaveLoading(false)
    }
  }

  // Fetch data when tab is clicked
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as any)
    if (tabId === 'announcements' && salesRepId && announcements.length === 0) {
      fetchAnnouncements(salesRepId)
    }
    if (tabId === 'reports' && salesRepId) {
      fetchReports(salesRepId)
      if (!reportConfig) {
        fetchReportConfig()
      }
    }
    if (tabId === 'leave' && salesRepId) {
      fetchLeaveRequests(salesRepId)
    }
  }

  const handleReportSubmitSuccess = () => {
    setShowReportForm(false)
    if (salesRepId) {
      fetchReports(salesRepId)
    }
  }

  const handleLeaveSubmitSuccess = () => {
    setShowLeaveForm(false)
    if (salesRepId) {
      fetchLeaveRequests(salesRepId)
    }
  }

  const handleMarkTaskComplete = async (taskId: string) => {
    // Implementation for marking task as complete
    console.log('Mark task complete:', taskId)
  }

  const handleMarkUpdateRead = async (updateId: string) => {
    // Implementation for marking update as read
    console.log('Mark update read:', updateId)
  }

  const handleLogout = () => {
    localStorage.removeItem('salesRepId')
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-32 mx-auto"></div>
        </div>
      </div>
    )
  }

  if (!dashboard) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Dashboard Not Available</h2>
          <p className="text-gray-600 mb-4">Unable to load your dashboard. Please try again.</p>
          <button
            onClick={() => salesRepId && fetchDashboard(salesRepId)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'tasks', name: 'My Tasks', icon: ClockIcon },
    { id: 'announcements', name: 'Announcements', icon: SpeakerWaveIcon },
    { id: 'reports', name: 'Reports', icon: DocumentTextIcon },
    { id: 'leave', name: 'Leave', icon: CalendarIcon },
    { id: 'suggestions', name: 'Suggestions', icon: LightBulbIcon },
    { id: 'content', name: 'Resources', icon: BookOpenIcon }
  ]

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Performance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Monthly Target</p>
              <p className="text-2xl font-bold text-gray-900">${dashboard.currentTargets.monthly.toLocaleString()}</p>
            </div>
            <ChartBarIcon className="h-8 w-8 text-blue-600" />
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Progress</span>
              <span className="font-medium">{dashboard.currentPerformance.completion.monthly.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, dashboard.currentPerformance.completion.monthly)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Quarterly Target</p>
              <p className="text-2xl font-bold text-gray-900">${dashboard.currentTargets.quarterly.toLocaleString()}</p>
            </div>
            <ChartBarIcon className="h-8 w-8 text-green-600" />
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Progress</span>
              <span className="font-medium">{dashboard.currentPerformance.completion.quarterly.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, dashboard.currentPerformance.completion.quarterly)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Annual Target</p>
              <p className="text-2xl font-bold text-gray-900">${dashboard.currentTargets.annual.toLocaleString()}</p>
            </div>
            <ChartBarIcon className="h-8 w-8 text-purple-600" />
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Progress</span>
              <span className="font-medium">{dashboard.currentPerformance.completion.annual.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
              <div 
                className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, dashboard.currentPerformance.completion.annual)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Upcoming Deadlines</h3>
          <div className="space-y-3">
            {dashboard.upcomingDeadlines.slice(0, 5).map((deadline) => (
              <div key={deadline.taskId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{deadline.title}</p>
                  <p className="text-xs text-gray-500">Due: {new Date(deadline.dueDate).toLocaleDateString()}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  deadline.priority === 'high' ? 'bg-red-100 text-red-800' :
                  deadline.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {deadline.priority}
                </span>
              </div>
            ))}
            {dashboard.upcomingDeadlines.length === 0 && (
              <p className="text-sm text-gray-500 italic">No upcoming deadlines</p>
            )}
          </div>
        </div>

        {/* Recent Updates */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Recent Updates 
            {dashboard.unreadUpdates.length > 0 && (
              <span className="ml-2 bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                {dashboard.unreadUpdates.length} new
              </span>
            )}
          </h3>
          <div className="space-y-3">
            {dashboard.unreadUpdates.slice(0, 5).map((update) => (
              <div key={update.id} className="p-3 bg-blue-50 border-l-4 border-blue-600 rounded-r-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{update.title}</p>
                    <p className="text-xs text-gray-600 mt-1">{update.content.substring(0, 100)}...</p>
                    <p className="text-xs text-gray-500 mt-1">{new Date(update.publishedAt).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={() => handleMarkUpdateRead(update.id)}
                    className="ml-2 text-blue-600 hover:text-blue-700"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            {dashboard.unreadUpdates.length === 0 && (
              <p className="text-sm text-gray-500 italic">No new updates</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  const renderTasks = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">My Tasks</h2>
        <span className="text-sm text-gray-500">{dashboard.pendingTasks.length} pending tasks</span>
      </div>

      <div className="space-y-4">
        {dashboard.pendingTasks.map((task) => (
          <div key={task.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    task.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                    task.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {task.priority}
                  </span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    task.status === 'pending' ? 'bg-gray-100 text-gray-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {task.status}
                  </span>
                </div>
                <p className="text-gray-600 mb-3">{task.description}</p>
                <div className="flex items-center text-sm text-gray-500 space-x-4">
                  {task.dueDate && (
                    <div className="flex items-center gap-1">
                      <CalendarIcon className="h-4 w-4" />
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <ClockIcon className="h-4 w-4" />
                    Created: {new Date(task.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                {task.status === 'pending' && (
                  <button
                    onClick={() => handleMarkTaskComplete(task.id)}
                    className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                  >
                    Mark Complete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {dashboard.pendingTasks.length === 0 && (
          <div className="text-center py-12">
            <CheckCircleIcon className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-500">You have no pending tasks at the moment.</p>
          </div>
        )}
      </div>
    </div>
  )

  const renderReports = () => (
    <div className="space-y-6">
      {/* Report Frequency Info Banner */}
      {reportConfig && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <ClockIcon className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-blue-900 mb-1">
                Report Frequency: {reportConfig.frequency.charAt(0).toUpperCase() + reportConfig.frequency.slice(1)}
              </h3>
              <p className="text-sm text-blue-700">
                {reportConfig.frequency === 'daily' && 'You are required to submit reports every day.'}
                {reportConfig.frequency === 'weekly' && 'You are required to submit reports every week.'}
                {reportConfig.frequency === 'monthly' && 'You are required to submit reports every month.'}
                {reportConfig.frequency === 'yearly' && 'You are required to submit reports annually.'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">My Reports</h2>
        <button
          onClick={() => setShowReportForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <PlusIcon className="h-5 w-5" />
          Submit Report
        </button>
      </div>

      {reportsLoading ? (
        <div className="text-center py-12">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-32 mx-auto"></div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-medium text-gray-900">
                      Report: {new Date(report.report_period_start).toLocaleDateString()} - {new Date(report.report_period_end).toLocaleDateString()}
                    </h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      report.status === 'approved' ? 'bg-green-100 text-green-800' :
                      report.status === 'reviewed' ? 'bg-blue-100 text-blue-800' :
                      report.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      report.status === 'submitted' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {report.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-500">Total Sales</p>
                      <p className="text-lg font-semibold text-gray-900">KES {parseFloat(report.total_sales || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">New Customers</p>
                      <p className="text-lg font-semibold text-gray-900">{report.new_customers || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Activities</p>
                      <p className="text-lg font-semibold text-gray-900">{report.activities_count || 0}</p>
                    </div>
                  </div>
                  {report.achievements && (
                    <div className="mb-2">
                      <p className="text-sm font-medium text-gray-700">Achievements:</p>
                      <p className="text-sm text-gray-600">{report.achievements}</p>
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-500 space-x-4">
                    <div className="flex items-center gap-1">
                      <CalendarIcon className="h-4 w-4" />
                      Submitted: {report.submitted_at ? new Date(report.submitted_at).toLocaleDateString() : 'Not submitted'}
                    </div>
                    {report.reviewer_name && (
                      <div className="flex items-center gap-1">
                        <UserIcon className="h-4 w-4" />
                        Reviewed by: {report.reviewer_name}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {reports.length === 0 && (
            <div className="text-center py-12">
              <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No reports yet</h3>
              <p className="text-gray-500 mb-4">Submit your first sales report to get started.</p>
              <button
                onClick={() => setShowReportForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Submit Report
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )

  const renderAnnouncements = () => {
    if (announcementsLoading) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <SpeakerWaveIcon className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Announcements</h2>
        </div>
        
        {announcements.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <SpeakerWaveIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No announcements at this time.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <div
                key={announcement.id}
                className="bg-white border border-gray-200 rounded-lg p-6"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">
                        {announcement.title}
                      </h3>
                      
                      {/* Targeting Badge */}
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        announcement.visibilityType === 'all_reps'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {announcement.visibilityType === 'all_reps' ? (
                          <>
                            <UserGroupIcon className="h-3 w-3" />
                            For All Teams
                          </>
                        ) : (
                          <>
                            <MapPinIcon className="h-3 w-3" />
                            For {announcement.targetRegion?.name || 'Your Region'}
                          </>
                        )}
                      </span>
                    </div>

                    <p className="text-gray-600 mb-3">{announcement.content}</p>

                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="h-4 w-4" />
                        {new Date(announcement.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                      {announcement.expiryDate && (
                        <span className="flex items-center gap-1">
                          <ClockIcon className="h-4 w-4" />
                          Expires: {new Date(announcement.expiryDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const renderLeave = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">Leave Requests</h2>
        <button
          onClick={() => setShowLeaveForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <PlusIcon className="h-5 w-5" />
          Apply for Leave
        </button>
      </div>

      {leaveLoading ? (
        <div className="text-center py-12">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-32 mx-auto"></div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {leaveRequests.map((leave) => (
            <div key={leave.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-medium text-gray-900">
                      {leave.leave_type_name}
                    </h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                      leave.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      leave.status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-500">Start Date</p>
                      <p className="text-base font-semibold text-gray-900">
                        {new Date(leave.start_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">End Date</p>
                      <p className="text-base font-semibold text-gray-900">
                        {new Date(leave.end_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Duration</p>
                      <p className="text-base font-semibold text-gray-900">
                        {leave.days_count || leave.total_days} days
                      </p>
                    </div>
                  </div>
                  {leave.reason && (
                    <div className="mb-3">
                      <p className="text-sm text-gray-500">Reason</p>
                      <p className="text-sm text-gray-700">{leave.reason}</p>
                    </div>
                  )}
                  {leave.rejection_reason && leave.status === 'rejected' && (
                    <div className="mt-2 bg-red-50 border border-red-200 rounded p-3">
                      <p className="text-xs text-red-800">
                        <strong>Admin Feedback (Rejected):</strong> {leave.rejection_reason}
                      </p>
                    </div>
                  )}
                  {leave.rejection_reason && leave.status === 'approved' && (
                    <div className="mt-2 bg-green-50 border border-green-200 rounded p-3">
                      <p className="text-xs text-green-800">
                        <strong>Admin Comments:</strong> {leave.rejection_reason}
                      </p>
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-500 space-x-4 mt-2">
                    <span>Applied: {new Date(leave.created_at).toLocaleDateString()}</span>
                    {leave.approved_at && (
                      <span>Processed: {new Date(leave.approved_at).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {leaveRequests.length === 0 && (
            <div className="text-center py-12">
              <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Leave Requests</h3>
              <p className="text-gray-500">You haven't applied for any leave yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )

  const renderContent = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">Resources & Training</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboard.recentContent.map((content) => (
          <div key={content.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 mb-2">{content.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{content.description}</p>
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                content.type === 'training' ? 'bg-purple-100 text-purple-800' :
                content.type === 'document' ? 'bg-blue-100 text-blue-800' :
                content.type === 'video' ? 'bg-red-100 text-red-800' :
                content.type === 'presentation' ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {content.type}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {content.category}
              </span>
              {content.url && (
                <a
                  href={content.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  View →
                </a>
              )}
            </div>
          </div>
        ))}
        {dashboard.recentContent.length === 0 && (
          <div className="col-span-full text-center py-12">
            <BookOpenIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No content available</h3>
            <p className="text-gray-500">Check back later for training materials and resources.</p>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <UserIcon className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Sales Dashboard</h1>
                <p className="text-sm text-gray-600">
                  Welcome back, {dashboard.profile.firstName} {dashboard.profile.lastName}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {tab.name}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'tasks' && renderTasks()}
        {activeTab === 'announcements' && renderAnnouncements()}
        {activeTab === 'reports' && renderReports()}
        {activeTab === 'leave' && renderLeave()}
        {activeTab === 'suggestions' && salesRepId && <SuggestionBox salesRepId={salesRepId} />}
        {activeTab === 'content' && renderContent()}
      </div>

      {/* Report Submission Form Modal */}
      {showReportForm && salesRepId && (
        <ReportSubmissionForm
          salesRepId={salesRepId}
          onSuccess={handleReportSubmitSuccess}
          onCancel={() => setShowReportForm(false)}
        />
      )}

      {/* Leave Application Form Modal */}
      {showLeaveForm && salesRepId && (
        <LeaveApplicationForm
          salesRepId={salesRepId}
          onSuccess={handleLeaveSubmitSuccess}
          onCancel={() => setShowLeaveForm(false)}
        />
      )}
    </div>
  )
}