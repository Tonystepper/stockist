'use client';

import React, { useState, useEffect } from 'react';
import { 
  MegaphoneIcon, 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  BookmarkIcon as BookmarkSolidIcon 
} from '@heroicons/react/24/solid';
import { 
  BookmarkIcon as BookmarkOutlineIcon, 
  XMarkIcon, 
  ExclamationTriangleIcon 
} from '@heroicons/react/24/outline';
import { customerGroups } from '@/lib/mockData';
import { Announcement, CustomerGroup } from '@/types/announcements';

// A simple rich text editor component (mock)
const RichTextEditor = ({ value, onChange }: { value: string, onChange: (value: string) => void }) => {
  return (
    <textarea
      value={value.replace(/<[^>]+>/g, '')} // Basic HTML stripping for display
      onChange={(e) => onChange(`<p>${e.target.value}</p>`)}
      className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
      placeholder="Enter announcement content..."
    />
  );
};

const AnnouncementModal = ({
  announcement,
  onClose,
  onSave,
  customerGroups
}: {
  announcement: Partial<Announcement> | null;
  onClose: () => void;
  onSave: (announcement: Announcement) => void;
  customerGroups: CustomerGroup[];
}) => {
  if (!announcement) return null;

  const [edited, setEdited] = useState<Partial<Announcement>>(announcement);

  const handleSave = () => {
    const newAnnouncement: Announcement = {
      id: edited.id || `ann-${Date.now()}`,
      createdAt: edited.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPinned: edited.isPinned || false,
      targetGroups: edited.targetGroups || [],
      isActive: edited.isActive !== undefined ? edited.isActive : true,
      priority: edited.priority || 'medium',
      ...edited,
      title: edited.title || 'Untitled',
      content: edited.content || '<p></p>',
    };
    onSave(newAnnouncement);
  };

  const toggleGroup = (groupId: string) => {
    const currentGroups = edited.targetGroups || [];
    const newGroups = currentGroups.includes(groupId)
      ? currentGroups.filter(id => id !== groupId)
      : [...currentGroups, groupId];
    setEdited({ ...edited, targetGroups: newGroups });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">{edited.id ? 'Edit' : 'Create'} Announcement</h3>
          <button onClick={onClose}><XMarkIcon className="h-6 w-6" /></button>
        </div>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={edited.title || ''}
            onChange={(e) => setEdited({ ...edited, title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          <RichTextEditor
            value={edited.content || ''}
            onChange={(content) => setEdited({ ...edited, content })}
          />
          <input
            type="date"
            placeholder="Expiration Date (optional)"
            value={edited.expiresAt?.split('T')[0] || ''}
            onChange={(e) => setEdited({ ...edited, expiresAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
          <div>
            <h4 className="font-semibold mb-2">Target Customer Groups (optional)</h4>
            <div className="flex flex-wrap gap-2">
              {customerGroups.map(group => (
                <button
                  key={group.id}
                  onClick={() => toggleGroup(group.id)}
                  className={`px-3 py-1 rounded-full text-sm ${
                    (edited.targetGroups || []).includes(group.id)
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  {group.name}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">If no group is selected, the announcement will be visible to all.</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end space-x-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 bg-green-600 text-white rounded-md">Save</button>
        </div>
      </div>
    </div>
  );
};

export default function AnnouncementsManagement() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Partial<Announcement> | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch announcements from API
  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/announcements');
      
      if (!response.ok) {
        throw new Error('Failed to fetch announcements');
      }
      
      const data = await response.json();
      if (data.success) {
        setAnnouncements(data.announcements || []);
      }
    } catch (err) {
      console.error('Error fetching announcements:', err);
      setError('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleSave = async (announcement: Announcement) => {
    try {
      const isEdit = announcements.some(a => a.id === announcement.id);
      
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(announcement),
      });

      if (!response.ok) {
        throw new Error('Failed to save announcement');
      }

      const data = await response.json();
      if (data.success) {
        // Refresh the announcements list
        await fetchAnnouncements();
        setSelectedAnnouncement(null);
      }
    } catch (err) {
      console.error('Error saving announcement:', err);
      setError('Failed to save announcement');
    }
  };

  const handleDelete = async (announcementId: string) => {
    try {
      // Call the DELETE API endpoint
      const response = await fetch(`/api/announcements?id=${announcementId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        // Remove from local state on successful deletion
        setAnnouncements(announcements.filter(a => a.id !== announcementId));
        setShowDeleteConfirm(null);
        console.log(`🗑️ Admin deleted announcement: ${announcementId} (removed for all users)`)
        
        // Notify other components about the update
        window.dispatchEvent(new CustomEvent('announcementUpdated'))
      } else {
        const data = await response.json()
        console.error('Delete failed:', data.error)
        setError(data.error || 'Failed to delete announcement')
      }
    } catch (err) {
      console.error('Error deleting announcement:', err);
      setError('Failed to delete announcement');
    }
  };

  const togglePin = async (announcementId: string) => {
    try {
      const announcement = announcements.find(a => a.id === announcementId);
      if (announcement) {
        const updatedAnnouncement = { ...announcement, isPinned: !announcement.isPinned };
        await handleSave(updatedAnnouncement);
      }
    } catch (err) {
      console.error('Error toggling pin:', err);
      setError('Failed to update announcement');
    }
  };

  const sortedAnnouncements = [...announcements].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const getGroupNames = (groupIds: string[] | undefined) => {
    if (!groupIds || groupIds.length === 0) return 'All';
    return groupIds.map(id => customerGroups.find(g => g.id === id)?.name).join(', ');
  };

  if (loading) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
        <div className="text-red-600 mb-4">{error}</div>
        <button
          onClick={fetchAnnouncements}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md border border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <MegaphoneIcon className="h-6 w-6 mr-2 text-green-600" />
          Announcements Management
        </h2>
        <button
          onClick={() => setSelectedAnnouncement({})}
          className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:opacity-90"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Create Announcement
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Target Groups</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedAnnouncements.map(ann => (
              <tr key={ann.id} className={`${ann.isPinned ? 'bg-green-50' : ''}`}>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{ann.title}</div>
                  <div className="text-sm text-gray-500" dangerouslySetInnerHTML={{ __html: ann.content.substring(0, 50) + '...' }} />
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{getGroupNames(ann.targetGroups)}</td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  <div>Created: {new Date(ann.createdAt).toLocaleDateString()}</div>
                  {ann.expiresAt && <div>Expires: {new Date(ann.expiresAt).toLocaleDateString()}</div>}
                </td>
                <td className="px-6 py-4 text-sm font-medium">
                  <div className="flex items-center space-x-3">
                    <button onClick={() => togglePin(ann.id)} title={ann.isPinned ? 'Unpin' : 'Pin'}>
                      {ann.isPinned ? <BookmarkSolidIcon className="h-5 w-5 text-green-600" /> : <BookmarkOutlineIcon className="h-5 w-5 text-gray-400" />}
                    </button>
                    <button onClick={() => setSelectedAnnouncement(ann)} title="Edit">
                      <PencilIcon className="h-5 w-5 text-gray-400 hover:text-green-600" />
                    </button>
                    <button onClick={() => setShowDeleteConfirm(ann)} title="Delete">
                      <TrashIcon className="h-5 w-5 text-gray-400 hover:text-red-600" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedAnnouncement && (
        <AnnouncementModal
          announcement={selectedAnnouncement}
          onClose={() => setSelectedAnnouncement(null)}
          onSave={handleSave}
          customerGroups={customerGroups}
        />
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
          <div className="bg-white rounded-lg p-6">
            <div className="flex items-start">
              <ExclamationTriangleIcon className="h-6 w-6 text-red-600 mr-3" />
              <div>
                <h3 className="text-lg font-bold">Delete Announcement</h3>
                <p className="mt-2 text-sm text-gray-600">Are you sure you want to delete "{showDeleteConfirm.title}"?</p>
                <p className="mt-1 text-xs text-red-600 font-medium">⚠️ This will permanently remove the announcement for ALL users.</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button onClick={() => setShowDeleteConfirm(null)} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
              <button onClick={() => handleDelete(showDeleteConfirm.id)} className="px-4 py-2 bg-red-600 text-white rounded-md">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

