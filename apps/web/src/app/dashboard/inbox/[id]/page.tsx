'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useInbox } from '@/lib/hooks/use-inbox';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Archive,
  FileText,
  Calendar,
  User,
  Briefcase,
  Download,
  ExternalLink,
} from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { InboxActionDialog } from '@/components/inbox/InboxActionDialog';

export default function InboxDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const { fetchEntry, selectedEntry, isLoading, markAsRead, archive } = useInbox();
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'APPROVED' | 'REJECTED'>('APPROVED');

  useEffect(() => {
    if (id) {
      fetchEntry(id);
    }
  }, [id, fetchEntry]);

  useEffect(() => {
    // Mark as read when viewing
    if (selectedEntry && !selectedEntry.is_read) {
      markAsRead(selectedEntry.id, true);
    }
  }, [selectedEntry]);

  const handleAction = (type: 'APPROVED' | 'REJECTED') => {
    setActionType(type);
    setActionDialogOpen(true);
  };

  const handleArchive = async () => {
    if (selectedEntry) {
      await archive(selectedEntry.id);
      router.push('/dashboard/inbox');
    }
  };

  if (isLoading || !selectedEntry) {
    return (
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push('/dashboard/inbox')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Inbox
        </Button>
        <div className="flex items-center gap-2">
          {selectedEntry.status === 'PENDING' && (
            <>
              <Button
                variant="default"
                onClick={() => handleAction('APPROVED')}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleAction('REJECTED')}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Reject
              </Button>
            </>
          )}
          <Button
            variant="outline"
            onClick={handleArchive}
          >
            <Archive className="h-4 w-4 mr-2" />
            Archive
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Header Info */}
          <Card>
            <CardHeader>
              <div className="flex items-start gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={selectedEntry.source_user.avatar_url} />
                  <AvatarFallback>
                    {selectedEntry.source_user.nama_lengkap?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-lg">
                    {selectedEntry.subject}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>{selectedEntry.source_user.nama_lengkap}</span>
                    <span>·</span>
                    <span>{selectedEntry.source_user.email}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {format(new Date(selectedEntry.created_at), 'PPpp', { locale: idLocale })}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {selectedEntry.priority !== 'NORMAL' && (
                    <Badge variant={selectedEntry.priority === 'URGENT' ? 'destructive' : 'default'}>
                      {selectedEntry.priority}
                    </Badge>
                  )}
                  {selectedEntry.action && (
                    <Badge variant={selectedEntry.action === 'APPROVED' ? 'default' : 'destructive'}>
                      {selectedEntry.action}
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            {selectedEntry.message && (
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{selectedEntry.message}</p>
              </CardContent>
            )}
          </Card>

          {/* Document Preview */}
          {selectedEntry.dokumen && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Attached Document
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Document Info */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded">
                      <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium">{selectedEntry.dokumen.nama_dokumen}</p>
                      <p className="text-sm text-muted-foreground">
                        {(selectedEntry.dokumen.ukuran_file / 1024 / 1024).toFixed(2)} MB · {selectedEntry.dokumen.kategori}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(selectedEntry.dokumen!.google_drive_link, '_blank')}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(selectedEntry.dokumen!.google_drive_link, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open in Drive
                    </Button>
                  </div>
                </div>

                {/* Document Preview (if embed_link available) */}
                {selectedEntry.dokumen.embed_link && (
                  <div className="border rounded-lg overflow-hidden">
                    <iframe
                      src={selectedEntry.dokumen.embed_link}
                      className="w-full h-[600px]"
                      title="Document Preview"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Action Note (if reviewed) */}
          {selectedEntry.action_note && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{selectedEntry.action_note}</p>
                {selectedEntry.reviewer && (
                  <p className="text-xs text-muted-foreground mt-2">
                    — {selectedEntry.reviewer.nama_lengkap}
                    {selectedEntry.reviewed_at && ` · ${format(new Date(selectedEntry.reviewed_at), 'PPpp', { locale: idLocale })}`}
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Metadata */}
        <div className="space-y-4">
          {/* Perkara Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Perkara
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-sm font-medium">{selectedEntry.perkara.nomor_perkara}</p>
                <p className="text-sm text-muted-foreground">{selectedEntry.perkara.judul}</p>
              </div>
              {selectedEntry.perkara.klien && (
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground">Klien</p>
                  <p className="text-sm">{selectedEntry.perkara.klien.nama}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Current Status</p>
                <Badge className="mt-1">{selectedEntry.status}</Badge>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Type</p>
                <p className="text-sm mt-1">{selectedEntry.type}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground">Priority</p>
                <p className="text-sm mt-1">{selectedEntry.priority}</p>
              </div>
              {selectedEntry.is_read && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground">Read Status</p>
                    <p className="text-sm mt-1">Read</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Action Dialog */}
      <InboxActionDialog
        open={actionDialogOpen}
        onOpenChange={setActionDialogOpen}
        entryId={selectedEntry.id}
        action={actionType}
      />
    </div>
  );
}
