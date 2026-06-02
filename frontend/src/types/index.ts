/* ─── TypeScript Types ──────────────────────────────────────── */

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  role: 'user' | 'analyst' | 'admin';
  is_active: boolean;
  date_joined: string;
}

export interface Report {
  id: number;
  title: string;
  description: string;
  phishing_type: 'email' | 'url' | 'attachment' | 'login_page' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'submitted' | 'reviewing' | 'resolved' | 'dismissed';
  suspicious_url: string;
  sender_email: string;
  reporter: number;
  reporter_name: string;
  assigned_analyst: number | null;
  analyst_name: string | null;
  attachments: Attachment[];
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  id: number;
  file: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  uploaded_at: string;
}

export interface InvestigationNote {
  id: number;
  content: string;
  analyst: number;
  analyst_name: string;
  created_at: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: number;
  user: number;
  username: string;
  action: string;
  resource_type: string;
  resource_id: string;
  details: string;
  ip_address: string;
  timestamp: string;
}

export interface DashboardStats {
  total_reports: number;
  submitted: number;
  reviewing: number;
  resolved: number;
  dismissed: number;
  critical: number;
  high: number;
}

export interface ChartData {
  severity: { severity: string; count: number }[];
  status: { status: string; count: number }[];
  phishing_type: { phishing_type: string; count: number }[];
  trend: { day: string; count: number }[];
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
