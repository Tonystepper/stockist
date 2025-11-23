'use client'

import { useState } from 'react'
import { 
  PlusIcon, 
  EnvelopeIcon, 
  UserIcon, 
  TrashIcon, 
  PencilIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon
} from '@heroicons/react/24/outline'
import { 
  getUsersByDistributor, 
  getCurrentDistributor, 
  currentUser, 
  userRoles,
  getUserRole,
  inviteUser,
  hasPermission
} from '@/lib/mockData'
import { CompanyUser, UserInvitation } from '@/types/pricing'

export function UserManagementTab() {
  const distributor = getCurrentDistributor(currentUser.id)
  const [users, setUsers] = useState(() => getUsersByDistributor(distributor?.id || ''))
  const [isInviting, setIsInviting] = useState(false)
  const [inviteForm, setInviteForm] = useState({
    email: '',
    roleId: 'orderer',
    message: ''
  })

  const canInvite = hasPermission(currentUser.id, 'users.invite')
  const canManage = hasPermission(currentUser.id, 'users.manage')

  const handleInviteUser = () => {
    if (!distributor || !inviteForm.email.trim()) return

    try {
      const invitation = inviteUser(
        inviteForm.email,
        inviteForm.roleId,
        distributor.id,
        currentUser.id
      )

      alert(`Invitation sent to ${inviteForm.email}`)
      setInviteForm({ email: '', roleId: 'orderer', message: '' })
      setIsInviting(false)
    } catch (error) {
      alert('Failed to send invitation. Please try again.')
    }
  }

  const toggleUserStatus = (userId: string) => {
    setUsers(prev => prev.map(user => 
      user.id === userId 
        ? { ...user, isActive: !user.isActive }
        : user
    ))
  }

  const changeUserRole = (userId: string, newRoleId: string) => {
    setUsers(prev => prev.map(user => 
      user.id === userId 
        ? { ...user, roleId: newRoleId }
        : user
    ))
  }

  const getStatusIcon = (user: CompanyUser) => {
    if (user.inviteStatus === 'pending') {
      return <ClockIcon className="w-5 h-5 text-yellow-500" />
    }
    if (user.isActive) {
      return <CheckCircleIcon className="w-5 h-5 text-green-500" />
    }
    return <XCircleIcon className="w-5 h-5 text-red-500" />
  }

  const getStatusText = (user: CompanyUser) => {
    if (user.inviteStatus === 'pending') return 'Pending Invitation'
    if (user.isActive) return 'Active'
    return 'Inactive'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (!canInvite && !canManage) {
    return (
      <div className="text-center py-8">
        <UserIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
        <p className="text-gray-500">
          You don't have permission to manage users. Contact your administrator for access.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">User Management</h2>
          <p className="text-sm text-gray-600">Manage company users and their permissions</p>
        </div>
        {canInvite && (
          <button
            onClick={() => setIsInviting(true)}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Invite User</span>
          </button>
        )}
      </div>

      {/* Invite User Modal */}
      {isInviting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Invite New User</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({...inviteForm, email: e.target.value})}
                    placeholder="user@company.com"
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role *
                  </label>
                  <select
                    value={inviteForm.roleId}
                    onChange={(e) => setInviteForm({...inviteForm, roleId: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                  >
                    {userRoles.map(role => (
                      <option key={role.id} value={role.id}>
                        {role.name} - {role.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Personal Message (Optional)
                  </label>
                  <textarea
                    value={inviteForm.message}
                    onChange={(e) => setInviteForm({...inviteForm, message: e.target.value})}
                    rows={3}
                    placeholder="Welcome to our team! You've been invited to access our wholesale platform..."
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-green-500"
                  />
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={handleInviteUser}
                  disabled={!inviteForm.email.trim()}
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 disabled:bg-gray-300"
                >
                  Send Invitation
                </button>
                <button
                  onClick={() => {
                    setIsInviting(false)
                    setInviteForm({ email: '', roleId: 'orderer', message: '' })
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users List */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Company Users ({users.length})</h3>
        </div>

        {users.length === 0 ? (
          <div className="p-8 text-center">
            <UserIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-500">Start by inviting your first team member.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {users.map((user) => {
              const role = getUserRole(user.roleId)
              const isCurrentUser = user.id === currentUser.id
              
              return (
                <div key={user.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <UserIcon className="w-6 h-6 text-gray-600" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium text-gray-900">{user.name}</h4>
                          {isCurrentUser && (
                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        <div className="flex items-center space-x-4 mt-1">
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(user)}
                            <span className="text-sm text-gray-600">{getStatusText(user)}</span>
                          </div>
                          <span className="text-sm text-gray-600">
                            Role: {role?.name || 'Unknown'}
                          </span>
                          {user.lastLogin && (
                            <span className="text-sm text-gray-500">
                              Last login: {formatDate(user.lastLogin)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {canManage && !isCurrentUser && (
                      <div className="flex items-center space-x-2">
                        {/* Role Change */}
                        <select
                          value={user.roleId}
                          onChange={(e) => changeUserRole(user.id, e.target.value)}
                          className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-green-500"
                        >
                          {userRoles.map(role => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          ))}
                        </select>

                        {/* Status Toggle */}
                        <button
                          onClick={() => toggleUserStatus(user.id)}
                          className={`px-3 py-1 rounded text-sm font-medium ${
                            user.isActive
                              ? 'bg-red-100 text-red-800 hover:bg-red-200'
                              : 'bg-green-100 text-green-800 hover:bg-green-200'
                          }`}
                        >
                          {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Role Description */}
                  {role && (
                    <div className="mt-3 ml-14">
                      <p className="text-sm text-gray-500">{role.description}</p>
                      <div className="mt-2">
                        <p className="text-xs text-gray-400">Permissions:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {role.permissions.slice(0, 3).map(permission => (
                            <span key={permission.id} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                              {permission.name}
                            </span>
                          ))}
                          {role.permissions.length > 3 && (
                            <span className="text-xs text-gray-500">
                              +{role.permissions.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Role Descriptions */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">User Roles</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {userRoles.map(role => (
            <div key={role.id} className="bg-white rounded-lg p-4 border border-gray-200">
              <h4 className="font-medium text-gray-900">{role.name}</h4>
              <p className="text-sm text-gray-600 mt-1">{role.description}</p>
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-2">Key Permissions:</p>
                <div className="space-y-1">
                  {role.permissions.slice(0, 4).map(permission => (
                    <p key={permission.id} className="text-xs text-gray-600">
                      • {permission.name}
                    </p>
                  ))}
                  {role.permissions.length > 4 && (
                    <p className="text-xs text-gray-500">
                      ... and {role.permissions.length - 4} more
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

