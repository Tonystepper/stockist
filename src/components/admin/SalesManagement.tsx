'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { 
  PlusIcon,
  UserGroupIcon,
  ChartBarIcon,
  DocumentTextIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  MapPinIcon,
  UsersIcon,
  SpeakerWaveIcon,
  CalendarDaysIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline'
import { SalesRep, CreateSalesRepData, UpdateSalesRepData } from '@/types/sales'
import UserListManagement from './UserListManagement'
import RegionManagement from './RegionManagement'
import SalesAnnouncementsManagement from './SalesAnnouncementsManagement'
import LeaveManagement from './LeaveManagement'
import AdminSuggestionsView from './AdminSuggestionsView'
import AdminSalesReportConfig from './AdminSalesReportConfig'
import AdminSalesReportsView from './AdminSalesReportsView'
import SalesPerformanceTracking from './SalesPerformanceTracking'

interface SalesManagementProps {
  // Add any props needed
}

type TabType = 'performance' | 'reps' | 'user-list' | 'regions' | 'announcements' | 'leave-management' | 'suggestions' | 'sales-reports' | 'sales-report-config'

export default function SalesManagement({}: SalesManagementProps) {
  const [activeTab, setActiveTab] = useState<TabType>('performance')
  const [salesReps, setSalesReps] = useState<SalesRep[]>([])
  const [filteredSalesReps, setFilteredSalesReps] = useState<SalesRep[]>([])
  const [regions, setRegions] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddRepForm, setShowAddRepForm] = useState(false)
  const [editingRep, setEditingRep] = useState<SalesRep | null>(null)
  
  // Get current admin user ID from localStorage
  const [currentAdminId, setCurrentAdminId] = useState<number>(1) // Default to 1
  
  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (currentUser) {
      try {
        const user = JSON.parse(currentUser)
        if (user.id) {
          setCurrentAdminId(Number(user.id))
        }
      } catch (error) {
        console.error('Error parsing current user:', error)
      }
    }
  }, [])
  const [formData, setFormData] = useState<CreateSalesRepData>({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    regionId: '',
    password: '',
    targets: {
      monthly: 0,
      quarterly: 0,
      annual: 0
    }
  })

  // Filter states for sales reps
  const [repSearchQuery, setRepSearchQuery] = useState('')
  const [repSuggestions, setRepSuggestions] = useState<string[]>([])
  const [showRepSuggestions, setShowRepSuggestions] = useState(false)
  const [activeRepSuggestion, setActiveRepSuggestion] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 20;

  const tabs = [
    { id: 'performance', name: 'Performance Tracking', icon: ChartBarIcon },
    { id: 'user-list', name: 'User Management', icon: UsersIcon },
    { id: 'regions', name: 'Regions', icon: MapPinIcon },
    { id: 'announcements', name: 'Announcements', icon: SpeakerWaveIcon },
    { id: 'leave-management', name: 'Leave Management', icon: CalendarDaysIcon },
    { id: 'suggestions', name: 'Suggestion Box', icon: LightBulbIcon },
    { id: 'sales-reports', name: 'Sales Reports', icon: DocumentTextIcon },
    { id: 'sales-report-config', name: 'Report Settings', icon: DocumentTextIcon }
  ]

  const fetchData = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const repsResponse = await fetch(`/api/admin/sales/reps?page=${page}&limit=${PAGE_SIZE}`);

      if (!repsResponse.ok) {
        const errorData = await repsResponse.json();
        throw new Error(`Failed to fetch sales reps: ${errorData.error || repsResponse.statusText}`);
      }

      const repsData = await repsResponse.json();
      setSalesReps(repsData.data || []);
      setFilteredSalesReps(repsData.data || []);
      setTotalPages(repsData.totalPages || 1);
      setCurrentPage(page);

    } catch (err: any) {
      console.error("Detailed fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [setLoading, setSalesReps]);

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage])

  // Filter sales reps when search query changes
  useEffect(() => {
    applyRepFilters()
  }, [salesReps, repSearchQuery])

  // Build suggestions as user types in sales reps search
  useEffect(() => {
    if (!repSearchQuery.trim()) {
      setRepSuggestions([])
      setShowRepSuggestions(false)
      setActiveRepSuggestion(-1)
      return
    }
    const query = repSearchQuery.toLowerCase()
    const nameSuggestions = salesReps
      .map(rep => `${rep.firstName} ${rep.lastName}`)
      .filter(name => name && name.toLowerCase().includes(query))
    const regionSuggestions = salesReps
      .map(rep => rep.regionId)
      .filter(region => region && region.toLowerCase().includes(query)) as string[]
    const uniqueSuggestions = Array.from(new Set([...nameSuggestions, ...regionSuggestions]))
    setRepSuggestions(uniqueSuggestions)
    setShowRepSuggestions(true)
    setActiveRepSuggestion(-1)
  }, [repSearchQuery, salesReps])

  const applyRepFilters = () => {
    let filtered = [...salesReps]
    const query = repSearchQuery.trim().toLowerCase()
    if (query) {
      filtered = filtered.filter(rep =>
        rep.regionId?.toLowerCase().includes(query) ||
        `${rep.firstName} ${rep.lastName}`.toLowerCase().includes(query) ||
        rep.email.toLowerCase().includes(query)
      )
    }
    setFilteredSalesReps(filtered)
  }
  const resetForm = () => {
    setFormData({
      email: '',
      firstName: '',
      lastName: '',
      phone: '',
      regionId: '',
      password: '',
      targets: {
        monthly: 0,
        quarterly: 0,
        annual: 0
      }
    })
    setEditingRep(null)
  }

  const handleCreateRep = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch('/api/admin/sales/reps', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Failed to create sales rep: ${errorData.error || response.statusText}`)
      }
      const newRep = await response.json()
      setSalesReps((prev) => [...prev, newRep])
      setFilteredSalesReps((prev) => [...prev, newRep])
      setShowAddRepForm(false)
      resetForm()
    } catch (err: any) {
      console.error("Error creating sales rep:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRep = async (updatedRep: SalesRep) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/sales/reps/${updatedRep.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedRep)
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Failed to update sales rep: ${errorData.error || response.statusText}`)
      }
      setSalesReps((prev) => 
        prev.map(rep => rep.id === updatedRep.id ? updatedRep : rep)
      )
      setFilteredSalesReps((prev) => 
        prev.map(rep => rep.id === updatedRep.id ? updatedRep : rep)
      )
      setEditingRep(null)
    } catch (err: any) {
      console.error("Error updating sales rep:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteRep = async (repId: string) => {
    if (!confirm("Are you sure you want to delete this sales representative?")) {
      return
    }
    setLoading(true)
    try {
      const response = await fetch(`/api/admin/sales/reps/${repId}`, {
        method: 'DELETE'
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Failed to delete sales rep: ${errorData.error || response.statusText}`)
      }
      setSalesReps((prev) => prev.filter(rep => rep.id !== repId))
      setFilteredSalesReps((prev) => prev.filter(rep => rep.id !== repId))
    } catch (err: any) {
      console.error("Error deleting sales rep:", err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Sales Management</h1>
        <p className="mt-1 text-sm text-gray-600">Manage sales representatives and distribute content.</p>
      </div>

      {/* Layout with Sidebar and Content */}
      <div className="flex gap-6">
        {/* Vertical Sidebar Navigation */}
        <div className="w-64 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700 border-l-4 border-blue-500'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {tab.name}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          {/* Tab Content */}
          {activeTab === 'performance' && <SalesPerformanceTracking />}
          {activeTab === 'user-list' && <UserListManagement />}
          {activeTab === 'regions' && <RegionManagement />}
          {activeTab === 'announcements' && <SalesAnnouncementsManagement />}
          {activeTab === 'leave-management' && <LeaveManagement adminId={currentAdminId} />}
          {activeTab === 'suggestions' && <AdminSuggestionsView adminId={String(currentAdminId)} adminName="Admin User" />}
          {activeTab === 'sales-reports' && <AdminSalesReportsView />}
          {activeTab === 'sales-report-config' && <AdminSalesReportConfig />}
        </div>
      </div>
    </div>
  )
}