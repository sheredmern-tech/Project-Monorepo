// ============================================================================
// Inbox Entity Types
// ============================================================================

export enum InboxEntryType {
  CLIENT_UPLOAD = 'CLIENT_UPLOAD',
  CLIENT_MESSAGE = 'CLIENT_MESSAGE',
  SYSTEM_NOTIFICATION = 'SYSTEM_NOTIFICATION',
}

export enum InboxStatus {
  PENDING = 'PENDING',
  IN_REVIEW = 'IN_REVIEW',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
}

export enum InboxAction {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  ARCHIVED = 'ARCHIVED',
  FORWARDED = 'FORWARDED',
}

export enum InboxPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export interface InboxSourceUser {
  id: string;
  nama_lengkap: string;
  email: string;
  avatar_url?: string;
  role?: string;
}

export interface InboxReviewer {
  id: string;
  nama_lengkap: string;
}

export interface InboxDokumen {
  id: string;
  nama_dokumen: string;
  kategori: string;
  google_drive_link: string;
  embed_link?: string;
  ukuran_file: number;
  tipe_file: string;
  tanggal_upload?: string;
}

export interface InboxPerkara {
  id: string;
  nomor_perkara: string;
  judul: string;
  klien?: {
    nama: string;
  };
}

export interface InboxEntry {
  id: string;
  type: InboxEntryType;
  source_user_id: string;
  perkara_id: string;
  dokumen_id?: string;
  subject: string;
  message?: string;
  metadata?: Record<string, any>;
  status: InboxStatus;
  priority: InboxPriority;
  is_read: boolean;
  reviewed_by?: string;
  reviewed_at?: string;
  action?: InboxAction;
  action_note?: string;
  created_at: string;
  updated_at: string;
  archived_at?: string;
  source_user: InboxSourceUser;
  reviewer?: InboxReviewer;
  dokumen?: InboxDokumen;
  perkara: InboxPerkara;
}

export interface InboxQueryParams {
  page?: number;
  limit?: number;
  status?: InboxStatus;
  is_read?: boolean;
  type?: InboxEntryType;
  perkara_id?: string;
  search?: string;
}

export interface InboxPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface InboxListResponse {
  data: InboxEntry[];
  pagination: InboxPagination;
}

export interface InboxUnreadCountResponse {
  unread_count: number;
}

export interface InboxActionRequest {
  action: 'APPROVED' | 'REJECTED';
  note?: string;
}

export interface InboxBulkIdsRequest {
  ids: string[];
}

export interface InboxMarkReadRequest {
  is_read: boolean;
}

export interface InboxBulkOperationResponse {
  success: boolean;
  updated?: number;
  archived?: number;
}
