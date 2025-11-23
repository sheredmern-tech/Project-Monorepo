// ============================================================================
// Inbox Custom Hooks
// ============================================================================

'use client';

import { useCallback, useEffect } from 'react';
import { useInboxStore } from '@/lib/stores/inbox.store';
import { inboxApi } from '@/lib/api/inbox.api';
import { toast } from 'sonner';

/**
 * Main inbox hook for managing inbox entries
 */
export function useInbox() {
  const store = useInboxStore();

  // Fetch inbox entries
  const fetchEntries = useCallback(async () => {
    try {
      store.setLoading(true);
      store.setError(null);

      // Filter out null values from filters
      const cleanFilters = Object.fromEntries(
        Object.entries(store.filters).filter(([_, value]) => value !== null && value !== '')
      );

      const params = {
        page: store.pagination.page,
        limit: store.pagination.limit,
        ...cleanFilters,
      };

      const response = await inboxApi.getAll(params);

      store.setEntries(response.data);
      store.setPagination(response.pagination);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch inbox entries';
      store.setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      store.setLoading(false);
    }
  }, [store.pagination.page, store.pagination.limit, store.filters]);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await inboxApi.getUnreadCount();
      store.setUnreadCount(response.unread_count);
    } catch (error) {
      console.error('Failed to fetch unread count', error);
    }
  }, []);

  // Fetch single entry
  const fetchEntry = useCallback(async (id: string) => {
    try {
      store.setLoading(true);
      const entry = await inboxApi.getById(id);
      store.setSelectedEntry(entry);
      return entry;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch inbox entry';
      toast.error(errorMsg);
      throw error;
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Mark as read
  const markAsRead = useCallback(
    async (id: string, isRead: boolean = true) => {
      try {
        await inboxApi.markAsRead(id, isRead);
        await fetchEntries();
        await fetchUnreadCount();
        toast.success(isRead ? 'Marked as read' : 'Marked as unread');
      } catch (error: any) {
        toast.error('Failed to update read status');
      }
    },
    [fetchEntries, fetchUnreadCount]
  );

  // Bulk mark as read
  const bulkMarkAsRead = useCallback(
    async (ids: string[]) => {
      try {
        const response = await inboxApi.bulkMarkAsRead(ids);
        await fetchEntries();
        await fetchUnreadCount();
        store.clearSelection();
        toast.success(`${response.updated || ids.length} items marked as read`);
      } catch (error) {
        toast.error('Failed to mark items as read');
      }
    },
    [fetchEntries, fetchUnreadCount]
  );

  // Take action
  const takeAction = useCallback(
    async (id: string, action: 'APPROVED' | 'REJECTED', note?: string) => {
      try {
        await inboxApi.takeAction(id, action, note);
        await fetchEntries();
        await fetchUnreadCount();
        const actionText = action === 'APPROVED' ? 'approved' : 'rejected';
        toast.success(`Document ${actionText} successfully`);
      } catch (error) {
        toast.error('Failed to take action');
      }
    },
    [fetchEntries, fetchUnreadCount]
  );

  // Archive
  const archive = useCallback(
    async (id: string) => {
      try {
        await inboxApi.archive(id);
        await fetchEntries();
        await fetchUnreadCount();
        toast.success('Item archived successfully');
      } catch (error) {
        toast.error('Failed to archive item');
      }
    },
    [fetchEntries, fetchUnreadCount]
  );

  // Bulk archive
  const bulkArchive = useCallback(
    async (ids: string[]) => {
      try {
        const response = await inboxApi.bulkArchive(ids);
        await fetchEntries();
        await fetchUnreadCount();
        store.clearSelection();
        toast.success(`${response.archived || ids.length} items archived`);
      } catch (error) {
        toast.error('Failed to archive items');
      }
    },
    [fetchEntries, fetchUnreadCount]
  );

  // Fetch archived entries
  const fetchArchived = useCallback(async () => {
    try {
      store.setLoading(true);
      store.setError(null);

      const params = {
        page: store.pagination.page,
        limit: store.pagination.limit,
        search: store.filters.search,
      };

      const response = await inboxApi.getArchived(params);

      store.setEntries(response.data);
      store.setPagination(response.pagination);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch archived entries';
      store.setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      store.setLoading(false);
    }
  }, [store.pagination.page, store.pagination.limit, store.filters.search]);

  return {
    // State
    entries: store.entries,
    selectedEntry: store.selectedEntry,
    unreadCount: store.unreadCount,
    isLoading: store.isLoading,
    error: store.error,
    selectedIds: store.selectedIds,
    filters: store.filters,
    pagination: store.pagination,

    // Fetch actions
    fetchEntries,
    fetchUnreadCount,
    fetchEntry,
    fetchArchived,

    // CRUD actions
    markAsRead,
    bulkMarkAsRead,
    takeAction,
    archive,
    bulkArchive,

    // Store actions
    setFilter: store.setFilter,
    resetFilters: store.resetFilters,
    toggleSelection: store.toggleSelection,
    selectAll: store.selectAll,
    clearSelection: store.clearSelection,
    nextPage: store.nextPage,
    prevPage: store.prevPage,
    setPage: store.setPage,
    reset: store.reset,
  };
}

/**
 * Separate hook for unread count (for header component)
 * Automatically polls every 30 seconds
 */
export function useInboxCount() {
  const unreadCount = useInboxStore((state) => state.unreadCount);
  const setUnreadCount = useInboxStore((state) => state.setUnreadCount);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await inboxApi.getUnreadCount();
      setUnreadCount(response.unread_count);
    } catch (error) {
      console.error('Failed to fetch unread count', error);
    }
  }, [setUnreadCount]);

  // Auto-fetch on mount and poll every 30 seconds
  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // 30 seconds
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  return {
    unreadCount,
    refetch: fetchUnreadCount,
  };
}
