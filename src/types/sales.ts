export interface Region {
  id: string
  name: string
  description?: string
  code?: string
  color: string
  isActive: boolean
  managerId?: string
  createdBy?: string
  createdAt: string
  updatedAt: string
  salesReps?: SalesRep[]
  manager?: {
    id: string
    email: string
    firstName: string
    lastName: string
  }
}

export interface CreateRegionData {
  name: string
  description?: string
  code?: string
  color: string
  isActive?: boolean
  managerId?: string
  createdBy?: string
}

export interface UpdateRegionData {
  name?: string
  description?: string
  code?: string
  color?: string
  isActive?: boolean
  managerId?: string
}

export interface Announcement {
  id: string
  title: string
  content: string
  visibilityType: 'all_reps' | 'specific_region'
  targetRegionId?: string
  targetRegion?: {
    id: string
    name: string
    code?: string
  }
  expiryDate?: string
  isActive: boolean
  createdBy: string
  createdAt: string
  updatedAt: string
  createdByUser?: {
    id: string
    email: string
    firstName: string
    lastName: string
  }
}

export interface CreateAnnouncementData {
  title: string
  content: string
  visibilityType: 'all_reps' | 'specific_region'
  targetRegionId?: string
  expiryDate?: string
}

export interface UpdateAnnouncementData {
  title?: string
  content?: string
  visibilityType?: 'all_reps' | 'specific_region'
  targetRegionId?: string
  expiryDate?: string
  isActive?: boolean
}

export interface AnnouncementRead {
  id: string
  announcementId: string
  salesRepId: string
  readAt: string
}

export interface SalesRep {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  regionId?: string
  region?: Region
  status: 'active' | 'inactive' | 'pending'
  role: 'sales-rep'
  createdAt: string
  updatedAt: string
  lastLogin?: string
  assignedBy: string // Admin ID who assigned them
  targets?: {
    monthly: number
    quarterly?: number
    annual: number
  }
  performance?: {
    currentMonth: number
    currentQuarter: number
    currentYear: number
  }
}

export interface SalesTask {
  id: string
  title: string
  description: string
  assignedTo: string // Sales Rep ID
  assignedBy: string // Admin ID
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled'
  dueDate: string
  completedAt?: string
  createdAt: string
  updatedAt: string
  notes?: string
  attachments?: string[]
}

export interface SalesReport {
  id: string
  salesRepId: string
  title: string
  content: string
  type: 'daily' | 'weekly' | 'monthly' | 'custom'
  reportDate: string
  submittedAt: string
  status: 'submitted' | 'reviewed' | 'approved' | 'rejected'
  reviewedBy?: string
  reviewNotes?: string
  metrics?: {
    leadsGenerated: number
    callsMade: number
    meetingsScheduled: number
    dealsProposed: number
    dealsWon: number
    revenue: number
  }
  attachments?: string[]
}

export interface SalesContent {
  id: string
  title: string
  type: 'document' | 'presentation' | 'video' | 'template' | 'training'
  url?: string
  content?: string
  description: string
  category: string
  tags: string[]
  createdBy: string
  createdAt: string
  updatedAt: string
  isActive: boolean
  accessLevel: 'all' | 'specific-reps'
  assignedReps?: string[]
}

export interface SalesUpdate {
  id: string
  title: string
  content: string
  type: 'announcement' | 'training' | 'policy' | 'achievement' | 'general'
  priority: 'low' | 'medium' | 'high'
  publishedBy: string
  publishedAt: string
  expiresAt?: string
  targetAudience: 'all' | 'specific-reps'
  targetReps?: string[]
  readBy: Array<{
    repId: string
    readAt: string
  }>
  isActive: boolean
}

export interface SalesRepDashboard {
  profile: SalesRep
  pendingTasks: SalesTask[]
  recentReports: SalesReport[]
  currentTargets: {
    monthly: number
    quarterly: number
    annual: number
  }
  currentPerformance: {
    monthly: number
    quarterly: number
    annual: number
    completion: {
      monthly: number // percentage
      quarterly: number
      annual: number
    }
  }
  unreadUpdates: SalesUpdate[]
  recentContent: SalesContent[]
  upcomingDeadlines: Array<{
    taskId: string
    title: string
    dueDate: string
    priority: string
  }>
}

export interface CreateSalesRepData {
  email: string
  firstName: string
  lastName: string
  phone?: string
  regionId?: string
  password: string
  targets?: {
    monthly: number
    quarterly?: number
    annual: number
  }
}

export interface UpdateSalesRepData {
  firstName?: string
  lastName?: string
  phone?: string
  regionId?: string
  status?: 'active' | 'inactive'
  targets?: {
    monthly: number
    quarterly?: number
    annual: number
  }
}

// Leave Management Types
export interface LeaveType {
  id: string
  name: string
  description?: string
  maxDaysPerYear?: number
  requiresApproval: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface LeaveRequest {
  id: string
  salesRepId: string
  leaveTypeId: string
  startDate: string
  endDate: string
  totalDays: number
  reason?: string
  status: 'pending' | 'approved' | 'rejected' | 'cancelled'
  reviewedBy?: string
  reviewedAt?: string
  adminComments?: string
  requestedAt: string
  createdAt: string
  updatedAt: string
  
  // Populated fields
  leaveType?: LeaveType
  salesRep?: {
    id: string
    firstName: string
    lastName: string
    email: string
    regionId?: string
    region?: {
      id: string
      name: string
      code?: string
    }
  }
  reviewedByUser?: {
    id: string
    firstName: string
    lastName: string
    email: string
  }
}

export interface CreateLeaveRequestData {
  leaveTypeId: string
  startDate: string
  endDate: string
  reason?: string
}

export interface UpdateLeaveRequestData {
  status?: 'pending' | 'approved' | 'rejected' | 'cancelled'
  adminComments?: string
  reviewedBy?: string
}

export interface LeaveBalance {
  id: string
  salesRepId: string
  leaveTypeId: string
  year: number
  allocatedDays: number
  usedDays: number
  remainingDays: number
  createdAt: string
  updatedAt: string
  leaveType?: LeaveType
}

export interface LeaveNotification {
  id: string
  leaveRequestId: string
  salesRepId: string
  notificationType: 'approved' | 'rejected' | 'cancelled'
  title: string
  message: string
  isRead: boolean
  createdAt: string
  readAt?: string
  leaveRequest?: LeaveRequest
}

export interface LeaveRequestsFilter {
  salesRepId?: string
  status?: string
  leaveTypeId?: string
  startDate?: string
  endDate?: string
  regionId?: string
}

export interface LeaveDashboard {
  totalRequests: number
  pendingRequests: number
  approvedRequests: number
  rejectedRequests: number
  recentRequests: LeaveRequest[]
}

// Suggestion Box System Types
export interface Suggestion {
  id: string
  title: string
  description: string
  isAnonymous: boolean
  salesRepId?: string | null // null for anonymous suggestions
  submitterName?: string // "Anonymous" for anonymous suggestions
  categoryId?: string | null
  categoryName?: string
  priority: 'low' | 'medium' | 'high'
  status: 'pending' | 'submitted' | 'reviewed' | 'in-progress' | 'implemented' | 'rejected'
  response?: string | null
  respondedBy?: string | null
  respondedAt?: string | null
  createdAt: string
  updatedAt: string
  salesRepNumber?: string | null
  regionName?: string | null
  responderName?: string | null
}

export interface SuggestionCategory {
  id: string
  name: string
  description?: string
  isActive: boolean
  createdAt: string
}

export interface CreateSuggestionData {
  title: string
  description: string
  isAnonymous: boolean
  categoryId?: string
  priority?: 'low' | 'medium' | 'high'
}

export interface UpdateSuggestionData {
  status?: 'pending' | 'submitted' | 'reviewed' | 'in-progress' | 'implemented' | 'rejected'
  adminResponse?: string
  respondedBy?: string
  priority?: 'low' | 'medium' | 'high'
  category?: string
}

export interface SuggestionsFilter {
  status?: string
  category?: string
  isAnonymous?: boolean
  priority?: string
  startDate?: string
  endDate?: string
}

export interface SuggestionStats {
  total: number
  anonymous: number
  named: number
  byStatus: Record<string, number>
  byCategory: Record<string, number>
}

// ================== SALES REPORT TYPES ==================

export interface SalesReportConfig {
  id: string
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  isActive: boolean
  createdBy?: string
  createdAt: string
  updatedAt: string
}

export interface SalesReport {
  id: string
  salesRepId: string
  submittedBy: string
  reportPeriodStart: string
  reportPeriodEnd: string
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  salesFigure: number
  activitiesCompleted: string
  challengesFaced?: string
  achievements?: string
  nextPeriodGoals?: string
  status: 'submitted' | 'reviewed' | 'approved' | 'rejected'
  adminFeedback?: string
  reviewedBy?: string
  reviewedAt?: string
  submittedAt: string
  createdAt: string
  updatedAt: string
  periodDisplay?: string
  attachmentCount?: number
  
  // Populated fields
  salesRep?: {
    id: string
    firstName: string
    lastName: string
    email: string
    regionId?: string
    region?: {
      id: string
      name: string
      code?: string
    }
  }
  reviewedByUser?: {
    id: string
    firstName: string
    lastName: string
    email: string
  }
}

export interface CreateSalesReportData {
  salesRepId: string
  submittedBy: string
  reportPeriodStart: string
  reportPeriodEnd: string
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  salesFigure: number
  activitiesCompleted: string
  challengesFaced?: string
  achievements?: string
  nextPeriodGoals?: string
}

export interface UpdateSalesReportData {
  salesFigure?: number
  activitiesCompleted?: string
  challengesFaced?: string
  achievements?: string
  nextPeriodGoals?: string
  status?: 'submitted' | 'reviewed' | 'approved' | 'rejected'
  adminFeedback?: string
  reviewedBy?: string
}

export interface SalesReportAttachment {
  id: string
  salesReportId: string
  fileName: string
  filePath: string
  fileSize?: number
  fileType?: string
  uploadDate: string
  uploadedBy?: string
  createdAt: string
}

export interface SalesReportTemplate {
  id: string
  name: string
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  fields: {
    requiredFields: string[]
    optionalFields: string[]
  }
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ReportPeriod {
  periodStart: string
  periodEnd: string
}

export interface SalesReportFilter {
  status?: string
  frequency?: string
  salesRepId?: string
  periodStart?: string
  periodEnd?: string
  search?: string
  regionId?: string
  rating?: string
}

export interface SalesReportStats {
  totalReports: number
  byStatus: Record<string, number>
  byFrequency: Record<string, number>
  byRating?: Record<string, number>
  totalSales: number
  avgSales: number
  topPerformers: Array<{
    salesRepId: string
    salesRepName: string
    totalSales: number
    reportCount: number
  }>
}