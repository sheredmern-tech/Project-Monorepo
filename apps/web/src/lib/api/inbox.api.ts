// ============================================================================
// Inbox API Client
// ============================================================================

import apiClient from './client';
import type {
  InboxEntry,
  InboxQueryParams,
  InboxListResponse,
  InboxUnreadCountResponse,
  InboxActionRequest,
  InboxBulkIdsRequest,
  InboxMarkReadRequest,
  InboxBulkOperationResponse,
} from '@/types/entities/inbox';

/**
 * Inbox API methods for managing inbox entries
 */
export const inboxApi = {
  /**
   * Get inbox entries with pagination and filters
   */
  getAll: async (params?: InboxQueryParams): Promise<InboxListResponse> => {
    const response = await apiClient.get<InboxListResponse>('/inbox', { params });
    return response.data;
  },

  /**
   * Get unread inbox count for badge
   */
  getUnreadCount: async (): Promise<InboxUnreadCountResponse> => {
    const response = await apiClient.get<InboxUnreadCountResponse>('/inbox/unread-count');
    return response.data;
  },

  /**
   * Get single inbox entry by ID
   */
  getById: async (id: string): Promise<InboxEntry> => {
    const response = await apiClient.get<InboxEntry>(`/inbox/${id}`);
    return response.data;
  },

  /**
   * Mark inbox entry as read/unread
   */
  markAsRead: async (id: string, is_read: boolean): Promise<InboxEntry> => {
    const response = await apiClient.patch<InboxEntry>(
      `/inbox/${id}/read`,
      { is_read } as InboxMarkReadRequest
    );
    return response.data;
  },

  /**
   * Bulk mark inbox entries as read
   */
  bulkMarkAsRead: async (ids: string[]): Promise<InboxBulkOperationResponse> => {
    const response = await apiClient.patch<InboxBulkOperationResponse>(
      '/inbox/bulk/mark-read',
      { ids } as InboxBulkIdsRequest
    );
    return response.data;
  },

  /**
   * Take action on inbox entry (approve/reject)
   */
  takeAction: async (
    id: string,
    action: 'APPROVED' | 'REJECTED',
    note?: string
  ): Promise<InboxEntry> => {
    const response = await apiClient.patch<InboxEntry>(
      `/inbox/${id}/action`,
      { action, note } as InboxActionRequest
    );
    return response.data;
  },

  /**
   * Archive inbox entry
   */
  archive: async (id: string): Promise<InboxEntry> => {
    const response = await apiClient.patch<InboxEntry>(`/inbox/${id}/archive`);
    return response.data;
  },

  /**
   * Bulk archive inbox entries
   */
  bulkArchive: async (ids: string[]): Promise<InboxBulkOperationResponse> => {
    const response = await apiClient.patch<InboxBulkOperationResponse>(
      '/inbox/bulk/archive',
      { ids } as InboxBulkIdsRequest
    );
    return response.data;
  },

  /**
   * Get archived inbox entries
   */
  getArchived: async (params?: InboxQueryParams): Promise<InboxListResponse> => {
    const response = await apiClient.get<InboxListResponse>('/inbox/archived/list', { params });
    return response.data;
  },
};
