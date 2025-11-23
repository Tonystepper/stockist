'use client';

import React, { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  SpeakerWaveIcon,
  EyeIcon,
  CalendarIcon,
  UserGroupIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '@/contexts/AuthContext';
import type { Announcement, CreateAnnouncementData, Region } from '@/types/sales';

interface SalesAnnouncementsManagementProps {
  onClose?: () => void;
}

export default function SalesAnnouncementsManagement({ onClose }: SalesAnnouncementsManagementProps) {
  const { currentUser } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [formData, setFormData] = useState<CreateAnnouncementData>({
    title: '',
    content: '',
    visibilityType: 'all_reps',
    targetRegionId: '',
    expiryDate: ''
  });

  useEffect(() => {
    fetchAnnouncements();
    fetchRegions();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch('/api/admin/sales-announcements');
      const result = await response.json();
      if (result.success) {
        setAnnouncements(result.data);
      }
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
  };

  const fetchRegions = async () => {
    try {
      const response = await fetch('/api/admin/regions?active=true');
      const result = await response.json();
      if (result.success) {
        setRegions(result.data);
      }
    } catch (error) {
      console.error('Error fetching regions:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      visibilityType: 'all_reps',
      targetRegionId: '',
      expiryDate: ''
    });
    setEditingAnnouncement(null);
    setShowCreateForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser?.id) {
      alert('User not authenticated');
      return;
    }
    
    try {
      const url = editingAnnouncement 
        ? `/api/admin/sales-announcements/${editingAnnouncement.id}`
        : '/api/admin/sales-announcements';
      
      const method = editingAnnouncement ? 'PUT' : 'POST';
      
      // Map frontend field names to API field names
      const submitData = {
        title: formData.title,
        content: formData.content,
        type: 'general',
        priority: 'normal',
        regionId: formData.visibilityType === 'specific_region' ? formData.targetRegionId : null,
        expiresAt: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : null,
        createdBy: currentUser.id
      };

      console.log('📤 Submitting sales announcement:', submitData);
      console.log('🔐 Current user:', currentUser);

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      const result = await response.json();
      console.log('📥 API response:', result);
      
      if (result.success) {
        await fetchAnnouncements();
        resetForm();
      } else {
        console.error('❌ Failed to save:', result);
        alert(result.error || 'Failed to save announcement');
      }
    } catch (error) {
      console.error('Error saving announcement:', error);
      alert('Failed to save announcement');
    }
  };

  const handleEdit = (announcement: Announcement) => {
    setFormData({
      title: announcement.title,
      content: announcement.content,
      visibilityType: announcement.visibilityType,
      targetRegionId: announcement.targetRegionId || '',
      expiryDate: announcement.expiryDate ? announcement.expiryDate.split('T')[0] : ''
    });
    setEditingAnnouncement(announcement);
    setShowCreateForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return;

    try {
      const response = await fetch(`/api/admin/sales-announcements/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      
      if (result.success) {
        await fetchAnnouncements();
      } else {
        alert(result.error || 'Failed to delete announcement');
      }
    } catch (error) {
      console.error('Error deleting announcement:', error);
      alert('Failed to delete announcement');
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

  const isExpired = (expiryDate?: string) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <SpeakerWaveIcon className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Sales Announcements</h2>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <PlusIcon className="h-4 w-4" />
          Create Announcement
        </button>
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {editingAnnouncement ? 'Edit Announcement' : 'Create New Announcement'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Visibility
                </label>
                <select
                  value={formData.visibilityType}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    visibilityType: e.target.value as 'all_reps' | 'specific_region',
                    targetRegionId: e.target.value === 'all_reps' ? '' : formData.targetRegionId
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all_reps">Send to All Sales Reps</option>
                  <option value="specific_region">Send to Specific Region</option>
                </select>
              </div>

              {formData.visibilityType === 'specific_region' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Region
                  </label>
                  <select
                    value={formData.targetRegionId}
                    onChange={(e) => setFormData({ ...formData, targetRegionId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    required={formData.visibilityType === 'specific_region'}
                  >
                    <option value="">Select a region</option>
                    {regions.map((region) => (
                      <option key={region.id} value={region.id}>
                        {region.name} {region.code && `(${region.code})`}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expiry Date (Optional)
              </label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {editingAnnouncement ? 'Update' : 'Create'} Announcement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <SpeakerWaveIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No announcements created yet.</p>
          </div>
        ) : (
          announcements.map((announcement) => (
            <div
              key={announcement.id}
              className={`bg-white border rounded-lg p-6 ${
                isExpired(announcement.expiryDate) ? 'border-red-200 bg-red-50' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-medium text-gray-900">
                      {announcement.title}
                    </h3>
                    
                    {/* Visibility Badge */}
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      announcement.visibilityType === 'all_reps'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {announcement.visibilityType === 'all_reps' ? (
                        <>
                          <UserGroupIcon className="h-3 w-3" />
                          All Teams
                        </>
                      ) : (
                        <>
                          <MapPinIcon className="h-3 w-3" />
                          {announcement.targetRegion?.name || 'Specific Region'}
                        </>
                      )}
                    </span>

                    {/* Expiry Badge */}
                    {announcement.expiryDate && (
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        isExpired(announcement.expiryDate)
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        <CalendarIcon className="h-3 w-3" />
                        {isExpired(announcement.expiryDate) ? 'Expired' : 'Expires'}
                      </span>
                    )}
                  </div>

                  <div className="text-gray-600 mb-3 whitespace-pre-wrap">{announcement.content}</div>

                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>Created: {formatDate(announcement.createdAt)}</span>
                    {announcement.expiryDate && (
                      <span>
                        Expires: {formatDate(announcement.expiryDate)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(announcement)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                    title="Edit announcement"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(announcement.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                    title="Delete announcement"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}