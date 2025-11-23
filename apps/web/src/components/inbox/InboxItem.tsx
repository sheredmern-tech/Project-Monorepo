'use client';

import { InboxEntry } from '@/types/entities/inbox';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInboxStore } from '@/lib/stores/inbox.store';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import {
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface InboxItemProps {
  entry: InboxEntry;
}

export function InboxItem({ entry }: InboxItemProps) {
  const router = useRouter();
  const { selectedIds, toggleSelection } = useInboxStore();
  const isSelected = selectedIds.has(entry.id);

  const handleClick = () => {
    router.push(`/dashboard/inbox/${entry.id}`);
  };

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const getStatusIcon = () => {
    if (entry.action === 'APPROVED') return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (entry.action === 'REJECTED') return <XCircle className="h-4 w-4 text-red-500" />;
    if (entry.status === 'IN_REVIEW') return <Clock className="h-4 w-4 text-blue-500" />;
    return null;
  };

  const getPriorityBadge = () => {
    if (entry.priority === 'URGENT') {
      return <Badge variant="destructive">Urgent</Badge>;
    }
    if (entry.priority === 'HIGH') {
      return <Badge variant="destructive" className="bg-orange-500">High</Badge>;
    }
    return null;
  };

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        !entry.is_read && 'border-l-4 border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20',
        isSelected && 'ring-2 ring-primary'
      )}
      onClick={handleClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <div onClick={handleCheckboxClick}>
            <Checkbox
              checked={isSelected}
              onCheckedChange={() => toggleSelection(entry.id)}
            />
          </div>

          {/* Avatar */}
          <Avatar className="h-10 w-10">
            <AvatarImage src={entry.source_user.avatar_url} />
            <AvatarFallback>
              {entry.source_user.nama_lengkap?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className={cn(
                    'font-medium truncate',
                    !entry.is_read && 'font-semibold'
                  )}>
                    {entry.source_user.nama_lengkap}
                  </p>
                  {!entry.is_read && (
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                  )}
                  {getStatusIcon()}
                </div>
                <p className={cn(
                  'text-sm truncate',
                  !entry.is_read ? 'font-medium text-foreground' : 'text-muted-foreground'
                )}>
                  {entry.subject}
                </p>
                {entry.message && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                    {entry.message}
                  </p>
                )}

                {/* Document & Perkara info */}
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  {entry.dokumen && (
                    <div className="flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      <span className="truncate">{entry.dokumen.nama_dokumen}</span>
                      <span>({(entry.dokumen.ukuran_file / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    <span className="truncate">{entry.perkara.nomor_perkara}</span>
                  </div>
                </div>
              </div>

              {/* Right side: Time & Priority */}
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDistanceToNow(new Date(entry.created_at), {
                    addSuffix: true,
                    locale: idLocale,
                  })}
                </span>
                {getPriorityBadge()}
                {entry.reviewer && (
                  <span className="text-xs text-muted-foreground">
                    Reviewed by {entry.reviewer.nama_lengkap}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
