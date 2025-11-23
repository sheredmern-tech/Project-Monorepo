// ============================================================================
// Inbox Store - Zustand State Management
// ============================================================================

import { create } from 'zustand';
import type {
  InboxEntry,
  InboxStatus,
  InboxEntryType,
  InboxPagination,
} from '@/types/entities/inbox';

interface InboxFilters {
  status: InboxStatus | null;
  is_read: boolean | null;
  type: InboxEntryType | null;
  perkara_id: string | null;
  search: string;
}

interface InboxState {
  // Data
  entries: InboxEntry[];
  selectedEntry: InboxEntry | null;
  unreadCount: number;

  // UI State
  isLoading: boolean;
  error: string | null;
  selectedIds: Set<string>;

  // Filters
  filters: InboxFilters;

  // Pagination
  pagination: InboxPagination;

  // Actions - Data setters
  setEntries: (entries: InboxEntry[]) => void;
  setSelectedEntry: (entry: InboxEntry | null) => void;
  setUnreadCount: (count: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Actions - Filters
  setFilter: (key: keyof InboxFilters, value: any) => void;
  resetFilters: () => void;

  // Actions - Selection
  toggleSelection: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;

  // Actions - Pagination
  setPagination: (pagination: Partial<InboxPagination>) => void;
  nextPage: () => void;
  prevPage: () => void;
  setPage: (page: number) => void;

  // Actions - Reset
  reset: () => void;
}

const initialFilters: InboxFilters = {
  status: null,
  is_read: null,
  type: null,
  perkara_id: null,
  search: '',
};

const initialPagination: InboxPagination = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
};

export const useInboxStore = create<InboxState>((set, get) => ({
  // Initial state
  entries: [],
  selectedEntry: null,
  unreadCount: 0,
  isLoading: false,
  error: null,
  selectedIds: new Set<string>(),
  filters: initialFilters,
  pagination: initialPagination,

  // Data setters
  setEntries: (entries) => set({ entries }),

  setSelectedEntry: (entry) => set({ selectedEntry: entry }),

  setUnreadCount: (count) => set({ unreadCount: count }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  // Filter actions
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
      pagination: { ...state.pagination, page: 1 }, // Reset to page 1 when filtering
    })),

  resetFilters: () =>
    set({
      filters: initialFilters,
      pagination: { ...get().pagination, page: 1 },
    }),

  // Selection actions
  toggleSelection: (id) =>
    set((state) => {
      const newSelection = new Set(state.selectedIds);
      if (newSelection.has(id)) {
        newSelection.delete(id);
      } else {
        newSelection.add(id);
      }
      return { selectedIds: newSelection };
    }),

  selectAll: () =>
    set((state) => ({
      selectedIds: new Set(state.entries.map((e) => e.id)),
    })),

  clearSelection: () => set({ selectedIds: new Set<string>() }),

  // Pagination actions
  setPagination: (pagination) =>
    set((state) => ({
      pagination: { ...state.pagination, ...pagination },
    })),

  nextPage: () =>
    set((state) => ({
      pagination: {
        ...state.pagination,
        page: Math.min(state.pagination.page + 1, state.pagination.totalPages),
      },
    })),

  prevPage: () =>
    set((state) => ({
      pagination: {
        ...state.pagination,
        page: Math.max(state.pagination.page - 1, 1),
      },
    })),

  setPage: (page) =>
    set((state) => ({
      pagination: {
        ...state.pagination,
        page: Math.max(1, Math.min(page, state.pagination.totalPages)),
      },
    })),

  // Reset state
  reset: () =>
    set({
      entries: [],
      selectedEntry: null,
      unreadCount: 0,
      isLoading: false,
      error: null,
      selectedIds: new Set<string>(),
      filters: initialFilters,
      pagination: initialPagination,
    }),
}));
