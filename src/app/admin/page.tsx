'use client'

import { useState, useEffect } from 'react'
import { 
  UserGroupIcon,
  CubeIcon,
  ChartBarIcon,
  CogIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CurrencyDollarIcon,
  ClockIcon,
  TruckIcon,
  DocumentTextIcon,
  BellIcon,
  ArrowTrendingUpIcon,
  UsersIcon,
  ShoppingBagIcon,
  ExclamationTriangleIcon,
  ViewColumnsIcon,
  Cog6ToothIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  CalendarIcon,
  BuildingStorefrontIcon,
  TagIcon,
  LifebuoyIcon,
  ShieldCheckIcon,
  UserPlusIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline'
import { PendingApprovals } from '@/components/admin/PendingApprovals'
import { AccountsManagement } from '@/components/admin/AccountsManagement'
import { CatalogManagement } from '@/components/admin/CatalogManagement'
import SupportDesk from '@/components/admin/SupportDesk'
import AnnouncementsManagement from '@/components/admin/AnnouncementsManagement'
import OrderManagement from '@/components/admin/OrderManagement'
import SalesManagement from '@/components/admin/SalesManagement'
import BackupManagement from '@/components/admin/BackupManagement'
import CompanySettings from '@/components/admin/CompanySettings'
import { Distributor } from '@/types/pricing'
import { useAuth } from '@/contexts/AuthContext'

type NavItem = {
  id: string
  name: string
  icon: React.ElementType
  children?: NavItem[]
}

const navigation: NavItem[] = [
  {
    id: 'distributor-management',
    name: 'Distributor Management',
    icon: BuildingStorefrontIcon,
    children: [
      {
        id: 'dashboard',
        name: 'Dashboard',
        icon: ChartBarIcon,
      },
      {
        id: 'approvals',
        name: 'Pending Approvals',
        icon: UserPlusIcon,
      },
      {
        id: 'accounts',
        name: 'Accounts',
        icon: UserGroupIcon,
      },
      {
        id: 'catalog',
        name: 'Catalog & Inventory',
        icon: CubeIcon,
      },
      {
        id: 'announcements',
        name: 'Announcements',
        icon: BellIcon,
      },
      {
        id: 'support',
        name: 'Support Desk',
        icon: LifebuoyIcon,
      },
      {
        id: 'orders',
        name: 'Orders',
        icon: ShoppingBagIcon,
      },
      {
        id: 'reporting',
        name: 'Reporting',
        icon: DocumentTextIcon,
      },
    ]
  },
  {
    id: 'sales',
    name: 'Sales Management',
    icon: UserGroupIcon,
  },
  {
    id: 'backup',
    name: 'Backup Management',
    icon: ShieldCheckIcon,
  },
  {
    id: 'company-settings',
    name: 'Company Settings',
    icon: CogIcon,
  },
]

export default function AdminDashboard() {
  const { currentUser, isAuthenticated, logout } = useAuth()
  const [activeView, setActiveView] = useState('approvals')
  const [expandedSection, setExpandedSection] = useState('distributor-management')
  const [pendingCount, setPendingCount] = useState(0)
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debug logging
  useEffect(() => {
    console.log('🔍 Admin Page Debug:');
    console.log('   isAuthenticated:', isAuthenticated);
    console.log('   currentUser:', currentUser);
    console.log('   userRole:', currentUser?.role);
  }, [isAuthenticated, currentUser]);

  // Redirect if not admin
  useEffect(() => {
    if (isAuthenticated && currentUser && currentUser.role !== 'Admin') {
      console.log('❌ Not admin, redirecting to dashboard');
      window.location.href = '/dashboard';
    }
  }, [isAuthenticated, currentUser]);

  const fetchDistributors = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/distributors');
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to fetch distributors');
      }
      
      const formattedDistributors = result.data.map((d: any) => ({
        id: d.company_id,
        name: d.contactName,
        email: d.email,
        company: d.companyName,
        customerGroupId: 'gold', // Placeholder
        isActive: d.status === 'approved',
        phone: d.phone,
      }));

      setDistributors(formattedDistributors);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching distributors:', err);
      setError(err.message || 'Failed to load distributors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeView === 'accounts') {
      fetchDistributors();
    }
  }, [activeView]);

  const handleApprovalSuccess = () => {
    // Refresh pending count
    // This is a simplified approach. A more robust solution might involve a dedicated endpoint.
    setPendingCount(prev => Math.max(0, prev - 1));
    // Refresh distributors list
    fetchDistributors();
  };

  const handleCreateDistributor = () => {
    // Open registration page in a new tab
    window.open('/register', '_blank');
  };

  const handleEditDistributor = (distributor: Distributor) => {
    // TODO: Implement edit functionality
    alert(`Edit functionality for ${distributor.name} will be implemented soon.`);
  };

  const handleDeleteDistributor = async (distributorId: string) => {
    if (!confirm('Are you sure you want to deactivate this distributor?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/distributors/${distributorId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to deactivate distributor');
      }

      // Refresh distributors list
      fetchDistributors();
      alert('Distributor deactivated successfully');
    } catch (error) {
      console.error('Error deactivating distributor:', error);
      alert('Failed to deactivate distributor');
    }
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Admin Dashboard Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <UserPlusIcon className="h-8 w-8 text-blue-500" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-blue-600">Pending Approvals</p>
                      <p className="text-2xl font-semibold text-blue-900">{pendingCount}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <UserGroupIcon className="h-8 w-8 text-green-500" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-green-600">Active Accounts</p>
                      <p className="text-2xl font-semibold text-green-900">{distributors.filter(d => d.isActive).length}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <ShoppingBagIcon className="h-8 w-8 text-purple-500" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-purple-600">Total Orders</p>
                      <p className="text-2xl font-semibold text-purple-900">-</p>
                    </div>
                  </div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <CubeIcon className="h-8 w-8 text-orange-500" />
                    <div className="ml-4">
                      <p className="text-sm font-medium text-orange-600">Products</p>
                      <p className="text-2xl font-semibold text-orange-900">-</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <button 
                  onClick={() => setActiveView('approvals')}
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <UserPlusIcon className="h-6 w-6 text-blue-500 mr-3" />
                  <span className="text-sm font-medium text-gray-700">Review Pending Approvals</span>
                </button>
                <button 
                  onClick={() => setActiveView('accounts')}
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <UserGroupIcon className="h-6 w-6 text-green-500 mr-3" />
                  <span className="text-sm font-medium text-gray-700">Manage Accounts</span>
                </button>
                <button 
                  onClick={() => setActiveView('orders')}
                  className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <ShoppingBagIcon className="h-6 w-6 text-purple-500 mr-3" />
                  <span className="text-sm font-medium text-gray-700">View Orders</span>
                </button>
              </div>
            </div>
          </div>
        )
      case 'approvals':
        return <PendingApprovals setPendingCount={setPendingCount} onApprovalSuccess={handleApprovalSuccess} />
      case 'accounts':
        return (
          <AccountsManagement 
            distributors={distributors}
            isLoading={loading}
            error={error}
            onRefresh={fetchDistributors}
            onCreateDistributor={handleCreateDistributor}
            onEditDistributor={handleEditDistributor}
            onDeleteDistributor={handleDeleteDistributor}
          />
        )
      case 'catalog':
        return <CatalogManagement />
      case 'announcements':
        return <AnnouncementsManagement />
      case 'support':
        return <SupportDesk />
      case 'sales':
        return <SalesManagement />
      case 'orders':
        return <OrderManagement />
      case 'reporting':
        return (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Analytics & Reports</h2>
            <p className="text-gray-600">Reporting features coming soon...</p>
          </div>
        )
      case 'backup':
        return <BackupManagement />
      case 'company-settings':
        return <CompanySettings />
      default:
        return <PendingApprovals setPendingCount={setPendingCount} onApprovalSuccess={handleApprovalSuccess} />
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Debug Info */}
      <div className="fixed top-4 right-4 z-50 bg-yellow-100 p-2 rounded text-xs">
        <div>User: {currentUser?.name || 'None'}</div>
        <div>Role: {currentUser?.role || 'None'}</div>
        <div>Auth: {isAuthenticated ? 'Yes' : 'No'}</div>
      </div>

      {/* Sidebar Navigation */}
      <div className="w-64 bg-white shadow-sm border-r border-gray-200">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900">Admin Panel</h2>
        </div>
        <nav className="mt-6">
          <div className="px-3">
            {navigation.map((item) => (
              <div key={item.id} className="mb-1">
                {/* Parent Nav Item */}
                <button
                  onClick={() => {
                    if (item.children) {
                      setExpandedSection(expandedSection === item.id ? '' : item.id)
                    } else {
                      setActiveView(item.id)
                    }
                  }}
                  className={`w-full group flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                    activeView === item.id || (item.children && item.children.some(child => child.id === activeView))
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <item.icon
                    className={`mr-3 h-5 w-5 ${
                      activeView === item.id || (item.children && item.children.some(child => child.id === activeView))
                        ? 'text-blue-500' 
                        : 'text-gray-400 group-hover:text-gray-500'
                    }`}
                  />
                  {item.name}
                  {item.children && (
                    <svg
                      className={`ml-auto h-4 w-4 transform transition-transform ${
                        expandedSection === item.id ? 'rotate-90' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </button>

                {/* Child Nav Items */}
                {item.children && expandedSection === item.id && (
                  <div className="ml-4 mt-1">
                    {item.children.map((child) => (
                      <button
                        key={child.id}
                        onClick={() => setActiveView(child.id)}
                        className={`w-full group flex items-center px-3 py-2 text-sm font-medium rounded-md mb-1 ${
                          activeView === child.id
                            ? 'bg-blue-50 text-blue-600 border-l-2 border-blue-500'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <child.icon
                          className={`mr-3 h-4 w-4 ${
                            activeView === child.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                          }`}
                        />
                        {child.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {/* Logout Button */}
          <div className="px-3 mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="w-full group flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-600 hover:text-red-700 hover:bg-red-50"
            >
              <ArrowRightOnRectangleIcon
                className="mr-3 h-5 w-5 text-gray-400 group-hover:text-red-500"
              />
              Logout
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}