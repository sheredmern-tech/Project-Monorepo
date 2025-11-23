'use client';

import { useEffect } from 'react';
import { useInbox } from '@/lib/hooks/use-inbox';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { InboxList } from '@/components/inbox/InboxList';
import { InboxEmpty } from '@/components/inbox/InboxEmpty';
import { Search, CheckCheck, Archive, Settings2 } from 'lucide-react';
import { InboxStatus, InboxEntryType } from '@/types/entities/inbox';
import { Skeleton } from '@/components/ui/skeleton';

export default function InboxPage() {
  const {
    entries,
    isLoading,
    filters,
    pagination,
    selectedIds,
    unreadCount,
    fetchEntries,
    setFilter,
    resetFilters,
    bulkMarkAsRead,
    bulkArchive,
    clearSelection,
    nextPage,
    prevPage,
  } = useInbox();

  // Fetch entries on mount and when filters/pagination change
  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const handleMarkAllRead = async () => {
    if (selectedIds.size > 0) {
      await bulkMarkAsRead(Array.from(selectedIds));
    }
  };

  const handleBulkArchive = async () => {
    if (selectedIds.size > 0) {
      await bulkArchive(Array.from(selectedIds));
    }
  };

  const unreadEntries = entries.filter((e) => !e.is_read);
  const pendingEntries = entries.filter((e) => e.status === 'PENDING');

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <PageHeader
        title="Inbox"
        description="Review and manage client uploads"
        action={
          selectedIds.size > 0 ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {selectedIds.size} selected
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkAllRead}
              >
                <CheckCheck className="h-4 w-4 mr-2" />
                Mark Read
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleBulkArchive}
              >
                <Archive className="h-4 w-4 mr-2" />
                Archive
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearSelection}
              >
                Clear
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm">
              <Settings2 className="h-4 w-4 mr-2" />
              Settings
            </Button>
          )
        }
      />

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search inbox..."
            className="pl-10"
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
          />
        </div>

        <Select
          value={filters.type || 'all'}
          onValueChange={(value) =>
            setFilter('type', value === 'all' ? null : (value as InboxEntryType))
          }
        >
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="CLIENT_UPLOAD">Client Upload</SelectItem>
            <SelectItem value="CLIENT_MESSAGE">Client Message</SelectItem>
            <SelectItem value="SYSTEM_NOTIFICATION">System</SelectItem>
          </SelectContent>
        </Select>

        {filters.status || filters.is_read !== null || filters.type || filters.search ? (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Reset Filters
          </Button>
        ) : null}
      </div>

      {/* Tabs */}
      <Tabs
        defaultValue="all"
        className="w-full"
        onValueChange={(value) => {
          if (value === 'all') {
            setFilter('status', null);
            setFilter('is_read', null);
          } else if (value === 'unread') {
            setFilter('status', null);
            setFilter('is_read', false);
          } else if (value === 'pending') {
            setFilter('status', 'PENDING' as InboxStatus);
            setFilter('is_read', null);
          }
        }}
      >
        <TabsList>
          <TabsTrigger value="all">
            All {entries.length > 0 && `(${pagination.total})`}
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread {unreadCount > 0 && `(${unreadCount})`}
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending {pendingEntries.length > 0 && `(${pendingEntries.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <InboxEmpty />
          ) : (
            <InboxList entries={entries} />
          )}
        </TabsContent>

        <TabsContent value="unread" className="mt-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : unreadEntries.length === 0 ? (
            <InboxEmpty message="No unread items" />
          ) : (
            <InboxList entries={unreadEntries} />
          )}
        </TabsContent>

        <TabsContent value="pending" className="mt-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : pendingEntries.length === 0 ? (
            <InboxEmpty message="No pending items" />
          ) : (
            <InboxList entries={pendingEntries} />
          )}
        </TabsContent>
      </Tabs>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page === 1}
              onClick={prevPage}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page === pagination.totalPages}
              onClick={nextPage}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
