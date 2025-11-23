'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { 
  UserPlusIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  ClockIcon, 
  ChevronDownIcon,
  ArrowPathIcon,
  PencilIcon,
  EyeIcon,
  DocumentIcon,
  ArrowDownTrayIcon,
  BuildingOfficeIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CalendarIcon
} from '@heroicons/react/24/outline'

interface PendingApplication {
  id: string;
  user_id: string;
  company_id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  salesRepInfo?: {
    regionId?: string;
    salesRepId?: string;
    howDidYouHear?: string;
    influencedBy?: string;
  };
}

interface DetailedApplication {
  id: string;
  companyInfo: {
    name: string;
    legalName: string;
    businessLicense: string;
    type: string;
    status: string;
  };
  contactInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
  };
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  } | null;
  documents: Array<{
    id: string;
    type: string;
    fileName: string;
    fileUrl?: string;
    fileSize: number;
    mimeType: string;
    uploadStatus: string;
    uploadedAt: string;
  }>;
  timeline: {
    submittedAt: string;
    approvedAt?: string;
    approvedBy?: string;
    rejectionReason?: string;
  };
}

interface PendingApprovalsProps {
  setPendingCount: (count: number | ((prevCount: number) => number)) => void;
  onApprovalSuccess: () => void;
}

export function PendingApprovals({ setPendingCount, onApprovalSuccess }: PendingApprovalsProps) {
  const { currentUser } = useAuth()
  const [applications, setApplications] = useState<PendingApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<PendingApplication | null>(null);
  const [detailedApp, setDetailedApp] = useState<DetailedApplication | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingAction, setProcessingAction] = useState<string | null>(null);

  // Load pending applications
  useEffect(() => {
    // Small delay to ensure server is ready
    const timer = setTimeout(() => {
      fetchPendingApplications();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const pending = applications.filter(app => app.status === 'pending').length;
    setPendingCount(pending);
  }, [applications, setPendingCount]);

  const fetchPendingApplications = async (retryCount = 0) => {
    try {
      setLoading(true);
      setError(null);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch('/api/admin/pending-approvals', {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json'
        }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch applications');
      }

      setApplications(result.data || []);
      setError(null); // Clear any previous errors on success
    } catch (err: any) {
      console.error('Error fetching applications:', err);

      // Retry logic for network errors
      if (retryCount < 3 && (err.name === 'TypeError' || err.name === 'AbortError' || err.message.includes('Failed to fetch'))) {
        console.log(`Retrying fetch (attempt ${retryCount + 1}/3)...`);
        setTimeout(() => fetchPendingApplications(retryCount + 1), 1500 * (retryCount + 1));
        return;
      }

      // Only set error if all retries failed
      if (retryCount >= 3) {
        setError('Unable to load applications after multiple attempts. Please refresh the page.');
      } else {
        setError(err.message || 'Failed to load applications. Please check your connection and try again.');
      }
    } finally {
      // Only set loading to false if this is not going to retry
      if (retryCount >= 3 || !error) {
        setLoading(false);
      }
    }
  };

  const handleViewDetails = async (app: PendingApplication) => {
    setSelectedApp(app);
    setIsModalOpen(true);
    setLoadingDetails(true);

    try {
      const response = await fetch(`/api/admin/applications/${app.company_id}`);
      const result = await response.json();

      if (response.ok) {
        setDetailedApp(result.data);
      } else {
        console.error('Failed to load application details:', result.error);
      }
    } catch (error) {
      console.error('Error loading application details:', error);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedApp(null);
    setDetailedApp(null);
  };

  const handleApprove = async (appId: string) => {
    if (!selectedApp) return;
    
    try {
      setProcessingAction('approving');
      const response = await fetch('/api/admin/pending-approvals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyId: selectedApp.company_id,
          userId: selectedApp.user_id,
          action: 'approve'
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to approve application');
      }

      // Instead of just updating local state, we refetch the data
      // to ensure consistency with the database.
      await fetchPendingApplications();
      onApprovalSuccess(); // Notify parent to refresh other data, like the main distributor list

      // Close modal after action
      handleCloseModal();
      
      // Optionally, show a less intrusive success message
      // For now, we rely on the UI update.
      
    } catch (err: any) {
      console.error('Error approving application:', err);
      alert(err.message || 'Failed to approve application'); // Keep alert for errors
    } finally {
      setProcessingAction(null);
    }
  };

  const handleReject = async (appId: string, reason: string) => {
    if (!selectedApp) return;
    
    try {
      setProcessingAction('rejecting');
      const response = await fetch('/api/admin/pending-approvals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyId: selectedApp.company_id,
          userId: selectedApp.user_id,
          action: 'reject',
          reason: reason
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to reject application');
      }

      // Refetch data for consistency
      await fetchPendingApplications();
      onApprovalSuccess(); // This will also trigger a refresh of the main list, which is fine.

      // Close modal
      handleCloseModal();

    } catch (err: any) {
      console.error('Error rejecting application:', err);
      alert(err.message || 'Failed to reject application'); // Keep alert for errors
    } finally {
      setProcessingAction(null);
    }
  };

  const pendingCount = applications.filter(app => app.status === 'pending').length;

  if (loading) {
    return (
      <div className="bg-white shadow-sm rounded-lg p-6">
        <div className="flex items-center justify-center py-8">
          <ArrowPathIcon className="w-6 h-6 animate-spin text-blue-500 mr-2" />
          <span className="text-gray-600">Loading pending applications...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white shadow-sm rounded-lg p-6">
        <div className="text-center py-8">
          <XCircleIcon className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => fetchPendingApplications()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-sm rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <UserPlusIcon className="w-6 h-6 mr-2 text-gray-500" />
          Pending Distributor Approvals
        </h2>
        {pendingCount > 0 && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
            {pendingCount} New
          </span>
        )}
      </div>

      {applications.filter(a => a.status === 'pending').length === 0 ? (
        <div className="text-center py-8">
          <CheckCircleIcon className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <p className="text-gray-600">No pending applications at this time. Great job!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.filter(a => a.status === 'pending').map((app) => (
            <div key={app.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4">
                    <div>
                      <h3 className="font-medium text-gray-900">{app.companyName}</h3>
                      <p className="text-sm text-gray-500">{app.contactName} • {app.email}</p>
                      <p className="text-sm text-gray-500">{app.phone} • {app.location}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center">
                      <ClockIcon className="w-4 h-4 mr-1" />
                      Submitted {new Date(app.submittedAt).toLocaleDateString()}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800`}>
                      Pending
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleViewDetails(app)}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                  >
                    <EyeIcon className="w-4 h-4 mr-2" />
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Enhanced Modal for viewing and processing applications */}
      {isModalOpen && selectedApp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl mx-4 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <BuildingOfficeIcon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Distributor Application</h3>
                  <p className="text-sm text-gray-500">{selectedApp.companyName}</p>
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-grow overflow-y-auto p-6">
              {loadingDetails ? (
                <div className="flex items-center justify-center py-12">
                  <ArrowPathIcon className="w-8 h-8 animate-spin text-blue-500 mr-3" />
                  <span className="text-gray-600">Loading application details...</span>
                </div>
              ) : detailedApp ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Company Information */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                        <BuildingOfficeIcon className="w-5 h-5 mr-2 text-gray-600" />
                        Company Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                          <p className="text-sm text-gray-900">{detailedApp.companyInfo.name}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Legal Name</label>
                          <p className="text-sm text-gray-900">{detailedApp.companyInfo.legalName || 'Same as company name'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Business Type</label>
                          <p className="text-sm text-gray-900 capitalize">{detailedApp.companyInfo.type}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Business License</label>
                          <p className="text-sm text-gray-900">{detailedApp.companyInfo.businessLicense || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                        <UserIcon className="w-5 h-5 mr-2 text-gray-600" />
                        Contact Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person</label>
                          <p className="text-sm text-gray-900">{detailedApp.contactInfo.firstName} {detailedApp.contactInfo.lastName}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                          <p className="text-sm text-gray-900 capitalize">{detailedApp.contactInfo.role}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                          <p className="text-sm text-gray-900">{detailedApp.contactInfo.email}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                          <p className="text-sm text-gray-900">{detailedApp.contactInfo.phone}</p>
                        </div>
                      </div>
                    </div>

                    {/* Address Information */}
                    {detailedApp.address && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                          <MapPinIcon className="w-5 h-5 mr-2 text-gray-600" />
                          Address Information
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                            <p className="text-sm text-gray-900">{detailedApp.address.line1}</p>
                            {detailedApp.address.line2 && (
                              <p className="text-sm text-gray-900">{detailedApp.address.line2}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                            <p className="text-sm text-gray-900">{detailedApp.address.city}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">County/State</label>
                            <p className="text-sm text-gray-900">{detailedApp.address.state}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                            <p className="text-sm text-gray-900">{detailedApp.address.postalCode}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                            <p className="text-sm text-gray-900">{detailedApp.address.country}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sales Representative Information */}
                    {selectedApp.salesRepInfo && (
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                          <UserPlusIcon className="w-5 h-5 mr-2 text-blue-600" />
                          Sales Representative Information
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">How did you hear about us?</label>
                            <p className="text-sm font-semibold text-gray-900">
                              {selectedApp.salesRepInfo.howDidYouHear === 'google-search' && 'Google Search'}
                              {selectedApp.salesRepInfo.howDidYouHear === 'friend' && 'A friend'}  
                              {selectedApp.salesRepInfo.howDidYouHear === 'sales-rep' && 'Our sales representative'}
                              {!selectedApp.salesRepInfo.howDidYouHear && 'Not specified'}
                            </p>
                          </div>
                          {selectedApp.salesRepInfo.howDidYouHear === 'sales-rep' && selectedApp.salesRepInfo.influencedBy && (
                            <div className="md:col-span-2">
                              <div className="bg-green-100 border border-green-300 rounded-md p-3">
                                <p className="text-sm text-green-800">
                                  <strong>Influenced by Sales Representative:</strong> This application was influenced by a sales representative.
                                </p>
                                <p className="text-xs text-green-700 mt-1">
                                  Sales Rep ID: {selectedApp.salesRepInfo.salesRepId}
                                </p>
                              </div>
                            </div>
                          )}
                          {(selectedApp.salesRepInfo.howDidYouHear === 'google-search' || selectedApp.salesRepInfo.howDidYouHear === 'friend') && (
                            <div className="md:col-span-2">
                              <div className="bg-gray-100 border border-gray-300 rounded-md p-3">
                                <p className="text-sm text-gray-800">
                                  <strong>Organic Registration:</strong> No sales representative influenced this registration.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Documents and Timeline */}
                  <div className="space-y-6">
                    {/* Documents */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                        <DocumentIcon className="w-5 h-5 mr-2 text-gray-600" />
                        Uploaded Documents
                      </h4>
                      {detailedApp.documents.length > 0 ? (
                        <div className="space-y-3">
                          {detailedApp.documents.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <DocumentIcon className="w-5 h-5 text-blue-600" />
                                <div>
                                  <p className="text-sm font-medium text-gray-900">{doc.fileName}</p>
                                  <p className="text-xs text-gray-500 capitalize">
                                    {doc.type.replace(/_/g, ' ')} • {(doc.fileSize / 1024).toFixed(1)} KB
                                  </p>
                                </div>
                              </div>
                              {doc.fileUrl ? (
                                <button className="text-blue-600 hover:text-blue-800">
                                  <ArrowDownTrayIcon className="w-4 h-4" />
                                </button>
                              ) : (
                                <span className="text-xs text-gray-500">Pending Upload</span>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No documents uploaded</p>
                      )}
                    </div>

                    {/* Timeline */}
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                        <CalendarIcon className="w-5 h-5 mr-2 text-gray-600" />
                        Application Timeline
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-start space-x-3">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">Application Submitted</p>
                            <p className="text-xs text-gray-500">
                              {new Date(detailedApp.timeline.submittedAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        {detailedApp.timeline.approvedAt && (
                          <div className="flex items-start space-x-3">
                            <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">Application Approved</p>
                              <p className="text-xs text-gray-500">
                                {new Date(detailedApp.timeline.approvedAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        )}
                        {detailedApp.timeline.rejectionReason && (
                          <div className="flex items-start space-x-3">
                            <div className="w-2 h-2 bg-red-600 rounded-full mt-2"></div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">Application Rejected</p>
                              <p className="text-xs text-gray-500">{detailedApp.timeline.rejectionReason}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <XCircleIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Failed to load application details</p>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200 bg-gray-50">
              {selectedApp.status === 'pending' && detailedApp && (
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      const reason = prompt('Please provide a reason for rejection:');
                      if (reason) {
                        handleReject(selectedApp.id, reason);
                      }
                    }}
                    disabled={!!processingAction}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {processingAction === 'rejecting' ? (
                      <ArrowPathIcon className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <XCircleIcon className="w-4 h-4 mr-2" />
                    )}
                    {processingAction === 'rejecting' ? 'Rejecting & Sending Email...' : 'Reject & Send Regret Email'}
                  </button>
                  <button
                    onClick={() => handleApprove(selectedApp.id)}
                    disabled={!!processingAction}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {processingAction === 'approving' ? (
                      <ArrowPathIcon className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircleIcon className="w-4 h-4 mr-2" />
                    )}
                    {processingAction === 'approving' ? 'Approving & Sending Email...' : 'Approve & Send Congratulations Email'}
                  </button>
                </div>
              )}

              {selectedApp.status === 'approved' && (
                <div className="bg-green-50 border border-green-200 rounded-md p-3">
                  <p className="text-sm text-green-800">
                    ✅ Approved by {selectedApp.approvedBy} on {selectedApp.approvedAt ? new Date(selectedApp.approvedAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              )}

              {selectedApp.status === 'rejected' && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-sm text-red-800">
                    ❌ Rejected {selectedApp.rejectionReason ? `- ${selectedApp.rejectionReason}` : ''}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}