import React, { useState, useEffect } from 'react';
import { CalendarIcon, ClockIcon, DocumentTextIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import type { LeaveType, CreateLeaveRequestData, LeaveBalance } from '@/types/sales';

interface LeaveApplicationFormProps {
  salesRepId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function LeaveApplicationForm({ salesRepId, onSuccess, onCancel }: LeaveApplicationFormProps) {
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [formData, setFormData] = useState<CreateLeaveRequestData>({
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [calculatedDays, setCalculatedDays] = useState(0);

  useEffect(() => {
    fetchLeaveTypes();
    fetchLeaveBalances();
  }, [salesRepId]);

  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      calculateDays();
    }
  }, [formData.startDate, formData.endDate]);

  const fetchLeaveTypes = async () => {
    try {
      const response = await fetch('/api/admin/leave-types');
      const result = await response.json();
      if (result.success) {
        setLeaveTypes(result.data);
      }
    } catch (error) {
      console.error('Error fetching leave types:', error);
    }
  };

  const fetchLeaveBalances = async () => {
    try {
      const response = await fetch(`/api/admin/leave-balances?salesRepId=${salesRepId}`);
      const result = await response.json();
      if (result.success) {
        setLeaveBalances(result.data);
      }
    } catch (error) {
      console.error('Error fetching leave balances:', error);
    }
  };

  const calculateDays = () => {
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    
    if (start && end && start <= end) {
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      setCalculatedDays(days);
    } else {
      setCalculatedDays(0);
    }
  };

  const getAvailableBalance = (leaveTypeId: string): number => {
    const balance = leaveBalances.find(b => b.leaveTypeId === leaveTypeId);
    return balance ? balance.remainingDays : 0;
  };

  const handleInputChange = (field: keyof CreateLeaveRequestData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
    setSuccess('');
  };

  const validateForm = (): boolean => {
    if (!formData.leaveTypeId) {
      setError('Please select a leave type');
      return false;
    }

    if (!formData.startDate || !formData.endDate) {
      setError('Please select both start and end dates');
      return false;
    }

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      setError('Start date cannot be in the past');
      return false;
    }

    if (start > end) {
      setError('Start date must be before or equal to end date');
      return false;
    }

    // Check if sufficient balance is available
    const availableBalance = getAvailableBalance(formData.leaveTypeId);
    if (calculatedDays > availableBalance) {
      setError(`Insufficient leave balance. Available: ${availableBalance} days, Requested: ${calculatedDays} days`);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/admin/leave-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          salesRepId
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Leave request submitted successfully!');
        setFormData({
          leaveTypeId: '',
          startDate: '',
          endDate: '',
          reason: ''
        });
        setCalculatedDays(0);
        
        // Refresh balances
        fetchLeaveBalances();
        
        // Call success callback
        if (onSuccess) {
          setTimeout(() => onSuccess(), 1500);
        }
      } else {
        setError(result.error || 'Failed to submit leave request');
      }
    } catch (error) {
      console.error('Error submitting leave request:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedLeaveType = leaveTypes.find(type => type.id === formData.leaveTypeId);
  const availableBalance = formData.leaveTypeId ? getAvailableBalance(formData.leaveTypeId) : 0;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <DocumentTextIcon className="h-6 w-6 text-blue-500 mr-2" />
          Apply for Leave
        </h2>
        {onCancel && (
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700"
          >
            <XCircleIcon className="h-6 w-6" />
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <div className="flex">
            <XCircleIcon className="h-5 w-5 text-red-400 mr-2 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
          <div className="flex">
            <CheckCircleIcon className="h-5 w-5 text-green-400 mr-2 mt-0.5" />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Leave Type Selection */}
        <div>
          <label htmlFor="leaveType" className="block text-sm font-medium text-gray-700 mb-2">
            Leave Type *
          </label>
          <select
            id="leaveType"
            value={formData.leaveTypeId}
            onChange={(e) => handleInputChange('leaveTypeId', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select leave type</option>
            {leaveTypes.map(type => (
              <option key={type.id} value={type.id}>
                {type.name} {type.description && `- ${type.description}`}
              </option>
            ))}
          </select>
          
          {formData.leaveTypeId && (
            <div className="mt-2 text-sm text-gray-600">
              <p>Available balance: <span className="font-medium text-blue-600">{availableBalance} days</span></p>
              {selectedLeaveType?.maxDaysPerYear && (
                <p>Maximum per year: {selectedLeaveType.maxDaysPerYear} days</p>
              )}
            </div>
          )}
        </div>

        {/* Date Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
              Start Date *
            </label>
            <div className="relative">
              <input
                type="date"
                id="startDate"
                value={formData.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <CalendarIcon className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
              End Date *
            </label>
            <div className="relative">
              <input
                type="date"
                id="endDate"
                value={formData.endDate}
                onChange={(e) => handleInputChange('endDate', e.target.value)}
                min={formData.startDate || new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <CalendarIcon className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>
        </div>

        {/* Calculated Days */}
        {calculatedDays > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <div className="flex items-center">
              <ClockIcon className="h-5 w-5 text-blue-500 mr-2" />
              <span className="text-sm text-blue-700">
                Total days requested: <span className="font-medium">{calculatedDays}</span>
              </span>
            </div>
            {formData.leaveTypeId && calculatedDays > availableBalance && (
              <p className="text-sm text-red-600 mt-1">
                ⚠️ Exceeds available balance by {calculatedDays - availableBalance} days
              </p>
            )}
          </div>
        )}

        {/* Reason */}
        <div>
          <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
            Reason (Optional)
          </label>
          <textarea
            id="reason"
            value={formData.reason}
            onChange={(e) => handleInputChange('reason', e.target.value)}
            rows={3}
            placeholder="Please provide a brief reason for your leave request..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          />
        </div>

        {/* Submit Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading || calculatedDays === 0}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Submitting...
              </>
            ) : (
              'Submit Leave Request'
            )}
          </button>
        </div>
      </form>

      {/* Leave Balance Summary */}
      {leaveBalances.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Your Leave Balance Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {leaveBalances.map(balance => (
              <div key={balance.id} className="bg-gray-50 rounded-md p-3">
                <div className="text-sm font-medium text-gray-900">
                  {balance.leaveType?.name}
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  <span className="text-green-600 font-medium">{balance.remainingDays}</span> / {balance.allocatedDays} days
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                  <div 
                    className="bg-blue-500 h-1.5 rounded-full" 
                    style={{ width: `${(balance.remainingDays / balance.allocatedDays) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}