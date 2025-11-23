import React, { useState, useEffect } from 'react';
import { 
  LightBulbIcon, 
  UserIcon, 
  EyeSlashIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import type { CreateSuggestionData, SuggestionCategory } from '@/types/sales';

interface SuggestionSubmissionFormProps {
  salesRepId: string;
  salesRepName: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function SuggestionSubmissionForm({ 
  salesRepId, 
  salesRepName, 
  onSuccess, 
  onCancel 
}: SuggestionSubmissionFormProps) {
  const [categories, setCategories] = useState<SuggestionCategory[]>([]);
  const [formData, setFormData] = useState<CreateSuggestionData & { submittedBy: string }>({
    content: '',
    isAnonymous: false,
    category: '',
    priority: 'medium',
    submittedBy: salesRepName
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/admin/suggestion-categories');
      const result = await response.json();
      if (result.success) {
        setCategories(result.data);
        // Set default category if available
        if (result.data.length > 0) {
          setFormData(prev => ({ ...prev, category: result.data[0].name }));
        }
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleInputChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
    setSuccess('');

    // Update character count for content
    if (field === 'content') {
      setCharCount(value.length);
    }
  };

  const validateForm = (): boolean => {
    if (!formData.content.trim()) {
      setError('Please enter your suggestion');
      return false;
    }

    if (formData.content.length > 2000) {
      setError('Suggestion must be less than 2000 characters');
      return false;
    }

    if (!formData.category) {
      setError('Please select a category');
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
      const submissionData = {
        content: formData.content.trim(),
        isAnonymous: formData.isAnonymous,
        category: formData.category,
        priority: formData.priority,
        salesRepId: formData.isAnonymous ? undefined : salesRepId,
        submittedBy: formData.isAnonymous ? undefined : formData.submittedBy
      };

      const response = await fetch('/api/admin/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Your suggestion has been submitted successfully! Thank you for your feedback.');
        setFormData({
          content: '',
          isAnonymous: false,
          category: categories.length > 0 ? categories[0].name : '',
          priority: 'medium',
          submittedBy: salesRepName
        });
        setCharCount(0);
        
        // Call success callback
        if (onSuccess) {
          setTimeout(() => onSuccess(), 2000);
        }
      } else {
        setError(result.error || 'Failed to submit suggestion');
      }
    } catch (error) {
      console.error('Error submitting suggestion:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <LightBulbIcon className="h-6 w-6 text-yellow-500 mr-2" />
          Submit a Suggestion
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
        {/* Anonymous Submission Option */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <input
                type="radio"
                id="named"
                name="submissionType"
                checked={!formData.isAnonymous}
                onChange={() => handleInputChange('isAnonymous', false)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="named" className="block text-sm font-medium text-gray-700 cursor-pointer">
                <div className="flex items-center">
                  <UserIcon className="h-4 w-4 mr-1" />
                  Submit with My Name
                </div>
              </label>
              <p className="text-xs text-gray-600 mt-1">
                Your name and region will be visible to administrators
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 mt-3">
            <div className="flex-shrink-0">
              <input
                type="radio"
                id="anonymous"
                name="submissionType"
                checked={formData.isAnonymous}
                onChange={() => handleInputChange('isAnonymous', true)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="anonymous" className="block text-sm font-medium text-gray-700 cursor-pointer">
                <div className="flex items-center">
                  <EyeSlashIcon className="h-4 w-4 mr-1" />
                  Submit Anonymously
                </div>
              </label>
              <p className="text-xs text-gray-600 mt-1">
                Your identity will be completely hidden from administrators
              </p>
            </div>
          </div>

          {formData.isAnonymous && (
            <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
              <div className="flex">
                <ExclamationTriangleIcon className="h-4 w-4 text-yellow-400 mr-2 mt-0.5" />
                <p className="text-xs text-yellow-700">
                  Note: Anonymous suggestions cannot be followed up with directly. If you need a response, consider submitting with your name.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Category Selection */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select a category</option>
            {categories.map(category => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
          {formData.category && (
            <p className="mt-1 text-xs text-gray-600">
              {categories.find(c => c.name === formData.category)?.description}
            </p>
          )}
        </div>

        {/* Priority Selection */}
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
            Priority
          </label>
          <select
            id="priority"
            value={formData.priority}
            onChange={(e) => handleInputChange('priority', e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="low">Low - Nice to have</option>
            <option value="medium">Medium - Would be helpful</option>
            <option value="high">High - Important improvement</option>
          </select>
        </div>

        {/* Suggestion Content */}
        <div>
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
            Your Suggestion *
          </label>
          <textarea
            id="content"
            value={formData.content}
            onChange={(e) => handleInputChange('content', e.target.value)}
            rows={6}
            maxLength={2000}
            placeholder="Please share your suggestion, idea, or feedback. Be as specific as possible to help us understand and implement your suggestion effectively..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            required
          />
          <div className="flex justify-between items-center mt-1">
            <p className="text-xs text-gray-600">
              Be specific and constructive in your feedback
            </p>
            <span className={`text-xs ${charCount > 1800 ? 'text-red-600' : 'text-gray-500'}`}>
              {charCount}/2000 characters
            </span>
          </div>
        </div>

        {/* Submission Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Submission Summary:</h4>
          <div className="text-sm text-blue-700 space-y-1">
            <p><span className="font-medium">Submitted as:</span> {formData.isAnonymous ? 'Anonymous' : formData.submittedBy}</p>
            <p><span className="font-medium">Category:</span> {formData.category || 'Not selected'}</p>
            <p><span className="font-medium">Priority:</span> {formData.priority}</p>
          </div>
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
            disabled={loading || !formData.content.trim() || !formData.category}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Submitting...
              </>
            ) : (
              <>
                <LightBulbIcon className="h-4 w-4 mr-2" />
                Submit Suggestion
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}