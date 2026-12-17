export type UserRole = 'student' | 'staff' | 'admin';

export type NormalUserRole = 'student' | 'staff';

export type ReportType = 'lost' | 'found';

export type ItemStatus = 'pending' | 'verified' | 'matched' | 'returned';

export type ItemVisibility = 'public' | 'restricted';

export type ClaimStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'cancelled';

export interface Profile {
  id: string;
  full_name: string;
  email?: string;
  role: UserRole;
  department?: string;
  campus_identifier?: string; // Student/Staff ID (private)
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  reporter_id: string | null;
  report_type: ReportType;
  title: string;
  category: string;
  description: string;
  location: string;
  incident_date: string; // YYYY-MM-DD
  approximate_time?: string;
  image_path: string; // Mandatory item photo storage path or URL
  status: ItemStatus;
  visibility: ItemVisibility;
  private_handover_notes?: string | null;
  matched_item_id?: string | null;
  verified_by?: string | null;
  verified_at?: string | null;
  matched_by?: string | null;
  matched_at?: string | null;
  owner_verified?: boolean;
  owner_verification_notes?: string | null;
  handover_recipient_name?: string | null;
  handover_recipient_email?: string | null;
  returned_by?: string | null;
  resolved_at?: string | null;
  created_at: string;
  updated_at: string;
  reporter?: Profile;
}

export interface Claim {
  id: string;
  item_id: string;
  claimant_id: string;
  ownership_explanation: string;
  private_verification_details: string;
  status: ClaimStatus;
  admin_notes?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
  item?: Item;
  claimant?: Profile;
  reviewer?: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  notification_type: 'claim_update' | 'item_update' | 'return_confirmation' | 'moderation_action' | 'system_alert';
  related_item_id?: string | null;
  related_claim_id?: string | null;
  read_at?: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  metadata: Record<string, any>;
  created_at: string;
  actor?: Profile;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  active: boolean;
  created_at: string;
}

export interface ItemFilterParams {
  search?: string;
  report_type?: ReportType | 'all';
  category?: string;
  location?: string;
  status?: ItemStatus | 'all';
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'newest' | 'oldest';
  page?: number;
  pageSize?: number;
}
