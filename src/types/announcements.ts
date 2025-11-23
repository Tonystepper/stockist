export interface CustomerGroup {
  id: string;
  name: string;
  description: string;
  color: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string; // Rich text content (HTML)
  priority: 'high' | 'medium' | 'low';
  targetGroups: string[]; // Customer group IDs or 'all' for everyone
  isActive: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}
