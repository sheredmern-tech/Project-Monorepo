'use client';

import { useEffect, useState } from 'react';
import { dokumenApi } from '@/lib/api/dokumen.api';
import { WorkflowStatus } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBadge, WorkflowActions } from '@/components/dokumen';
import {
  Inbox,
  Send,
  Eye,
  CheckCircle2,
  XCircle,
  Archive,
  Search,
  Filter,
  Loader2,
  FileText,
  Calendar,
  User,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { id as indonesian } from 'date-fns/locale';
import { useAuth } from '@/lib/hooks/use-auth';

export default function DokumenInboxPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<WorkflowStatus>(WorkflowStatus.SUBMITTED);
  const [documents, setDocuments] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadDocuments();
    loadStats();
  }, [activeTab]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await dokumenApi.getWorkflowQueue({
        status: activeTab,
        page: 1,
        limit: 50,
      });
      setDocuments(response.data || []);
    } catch (error) {
      console.error('Failed to load documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await dokumenApi.getWorkflowStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const filteredDocuments = documents.filter((doc) =>
    doc.dokumen.nama_dokumen.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabsConfig = [
    {
      value: WorkflowStatus.SUBMITTED,
      label: 'Perlu Review',
      icon: Send,
      color: 'blue',
      count: stats[WorkflowStatus.SUBMITTED] || 0,
    },
    {
      value: WorkflowStatus.IN_REVIEW,
      label: 'Sedang Review',
      icon: Eye,
      color: 'yellow',
      count: stats[WorkflowStatus.IN_REVIEW] || 0,
    },
    {
      value: WorkflowStatus.APPROVED,
      label: 'Disetujui',
      icon: CheckCircle2,
      color: 'green',
      count: stats[WorkflowStatus.APPROVED] || 0,
    },
    {
      value: WorkflowStatus.REJECTED,
      label: 'Ditolak',
      icon: XCircle,
      color: 'red',
      count: stats[WorkflowStatus.REJECTED] || 0,
    },
    {
      value: WorkflowStatus.ARCHIVED,
      label: 'Arsip',
      icon: Archive,
      color: 'gray',
      count: stats[WorkflowStatus.ARCHIVED] || 0,
    },
  ];

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Inbox className="w-8 h-8" />
            Kotak Masuk Dokumen
          </h1>
          <p className="text-muted-foreground mt-1">
            Kelola dan review dokumen workflow
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {tabsConfig.map((tab) => {
          const Icon = tab.icon;
          return (
            <Card
              key={tab.value}
              className={`cursor-pointer transition-all hover:shadow-md ${
                activeTab === tab.value ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setActiveTab(tab.value as WorkflowStatus)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Icon className={`w-5 h-5 text-${tab.color}-500`} />
                  <Badge variant="secondary">{tab.count}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm font-medium">{tab.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Search & Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari dokumen..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" className="gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Content */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as WorkflowStatus)}>
        <TabsList className="grid w-full grid-cols-5">
          {tabsConfig.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger key={tab.value} value={tab.value} className="gap-2">
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.count > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {tab.count}
                  </Badge>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {tabsConfig.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredDocuments.length === 0 ? (
              <EmptyState status={tab.value as WorkflowStatus} icon={tab.icon} />
            ) : (
              <div className="space-y-3">
                {filteredDocuments.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    userRole={user?.role}
                    onUpdate={loadDocuments}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

// Empty State Component
function EmptyState({
  status,
  icon: Icon,
}: {
  status: WorkflowStatus;
  icon: any;
}) {
  const messages: Record<WorkflowStatus, { title: string; description: string }> = {
    [WorkflowStatus.DRAFT]: {
      title: 'Tidak ada draft',
      description: 'Semua dokumen sudah disubmit untuk review',
    },
    [WorkflowStatus.SUBMITTED]: {
      title: 'Kotak Masuk Kosong',
      description: 'Belum ada dokumen yang perlu direview',
    },
    [WorkflowStatus.IN_REVIEW]: {
      title: 'Tidak Ada yang Sedang Direview',
      description: 'Semua dokumen sudah selesai direview',
    },
    [WorkflowStatus.APPROVED]: {
      title: 'Belum Ada Dokumen Disetujui',
      description: 'Dokumen yang disetujui akan muncul di sini',
    },
    [WorkflowStatus.REJECTED]: {
      title: 'Tidak Ada Dokumen Ditolak',
      description: 'Dokumen yang ditolak akan muncul di sini',
    },
    [WorkflowStatus.ARCHIVED]: {
      title: 'Arsip Kosong',
      description: 'Belum ada dokumen yang diarsipkan',
    },
  };

  const message = messages[status];

  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-16">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <Icon className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">{message.title}</h3>
        <p className="text-sm text-muted-foreground text-center max-w-sm">
          {message.description}
        </p>
      </CardContent>
    </Card>
  );
}

// Document Card Component
function DocumentCard({
  document,
  userRole,
  onUpdate,
}: {
  document: any;
  userRole?: string;
  onUpdate: () => void;
}) {
  const doc = document.dokumen;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-3">
            {/* Title & Status */}
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold">{doc.nama_dokumen}</h3>
                  <StatusBadge status={document.current_status} />
                </div>
                <p className="text-sm text-muted-foreground">
                  Perkara: {doc.perkara.nomor_perkara} - {doc.perkara.judul}
                </p>
              </div>
            </div>

            {/* Meta Info */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground pl-8">
              {document.submitter && (
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span>Oleh: {document.submitter.nama_lengkap}</span>
                </div>
              )}
              {document.submitted_at && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>
                    {formatDistanceToNow(new Date(document.submitted_at), {
                      addSuffix: true,
                      locale: indonesian,
                    })}
                  </span>
                </div>
              )}
            </div>

            {/* Rejection Reason */}
            {document.rejection_reason && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3 ml-8">
                <p className="text-sm font-medium text-red-800">
                  Alasan Ditolak:
                </p>
                <p className="text-sm text-red-700 mt-1">
                  {document.rejection_reason}
                </p>
              </div>
            )}

            {/* Notes */}
            {document.notes && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3 ml-8">
                <p className="text-sm text-blue-700 italic">{document.notes}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="ml-4">
            <WorkflowActions
              dokumenId={doc.id}
              currentStatus={document.current_status}
              userRole={userRole as any}
              onSuccess={onUpdate}
              variant="compact"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
