export type SupportTicketStatus = 'Open' | 'In Progress' | 'Closed';
export type SupportIssueType = 'Order Issue' | 'Product Question' | 'Technical Problem' | 'Return Request';

export interface TicketComment {
  id: string;
  ticketId: string;
  commenterId: string; // Can be a distributor user ID or an admin/support agent ID
  commenterName: string;
  content: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  distributorId: string;
  subject: string;
  description: string;
  issueType: SupportIssueType;
  status: SupportTicketStatus;
  createdAt: string;
  updatedAt: string;
  relatedOrderId?: string;
  comments: TicketComment[];
  assignedTo?: string; // Admin/Agent ID
}
