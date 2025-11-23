import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInboxEntryDto } from './dto/create-inbox-entry.dto';
import { InboxQueryDto } from './dto/inbox-query.dto';
import { InboxActionDto } from './dto/inbox-action.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class InboxService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new inbox entry (called from dokumen service when client uploads)
   */
  async createEntry(data: CreateInboxEntryDto) {
    const entry = await this.prisma.inboxEntry.create({
      data: {
        type: 'CLIENT_UPLOAD',
        source_user_id: data.userId,
        perkara_id: data.perkaraId,
        dokumen_id: data.dokumenId,
        subject: `Upload dokumen: ${data.namaFile}`,
        message: data.catatan,
        metadata: data.metadata || {
          file_name: data.namaFile,
          file_size: data.fileSize,
          category: data.kategori,
        },
      },
      include: {
        source_user: {
          select: {
            id: true,
            nama_lengkap: true,
            email: true,
            avatar_url: true,
          },
        },
        dokumen: {
          select: {
            id: true,
            nama_dokumen: true,
            kategori: true,
            google_drive_link: true,
            ukuran_file: true,
            tipe_file: true,
          },
        },
        perkara: {
          select: {
            id: true,
            nomor_perkara: true,
            judul: true,
          },
        },
      },
    });

    return entry;
  }

  /**
   * Get inbox entries with pagination and filters
   */
  async findAll(query: InboxQueryDto) {
    const { page = 1, limit = 20, status, is_read, type, perkara_id, search } = query;

    const where: Prisma.InboxEntryWhereInput = {
      archived_at: null, // Only non-archived
      ...(status && { status }),
      ...(is_read !== undefined && { is_read }),
      ...(type && { type }),
      ...(perkara_id && { perkara_id }),
      ...(search && {
        OR: [
          { subject: { contains: search, mode: 'insensitive' } },
          { message: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [entries, total] = await Promise.all([
      this.prisma.inboxEntry.findMany({
        where,
        include: {
          source_user: {
            select: {
              id: true,
              nama_lengkap: true,
              email: true,
              avatar_url: true,
              role: true,
            },
          },
          reviewer: {
            select: {
              id: true,
              nama_lengkap: true,
            },
          },
          dokumen: {
            select: {
              id: true,
              nama_dokumen: true,
              kategori: true,
              google_drive_link: true,
              embed_link: true,
              ukuran_file: true,
              tipe_file: true,
            },
          },
          perkara: {
            select: {
              id: true,
              nomor_perkara: true,
              judul: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.inboxEntry.count({ where }),
    ]);

    return {
      data: entries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get unread count for badge
   */
  async getUnreadCount() {
    const count = await this.prisma.inboxEntry.count({
      where: {
        is_read: false,
        archived_at: null,
        status: { not: 'ARCHIVED' },
      },
    });

    return { unread_count: count };
  }

  /**
   * Get single inbox entry by ID
   */
  async findOne(id: string) {
    const entry = await this.prisma.inboxEntry.findUnique({
      where: { id },
      include: {
        source_user: {
          select: {
            id: true,
            nama_lengkap: true,
            email: true,
            avatar_url: true,
            role: true,
          },
        },
        reviewer: {
          select: {
            id: true,
            nama_lengkap: true,
          },
        },
        dokumen: {
          select: {
            id: true,
            nama_dokumen: true,
            kategori: true,
            google_drive_link: true,
            embed_link: true,
            ukuran_file: true,
            tipe_file: true,
            tanggal_upload: true,
          },
        },
        perkara: {
          select: {
            id: true,
            nomor_perkara: true,
            judul: true,
            klien: {
              select: {
                nama: true,
              },
            },
          },
        },
      },
    });

    if (!entry) {
      throw new NotFoundException(`Inbox entry with ID ${id} not found`);
    }

    return entry;
  }

  /**
   * Mark inbox entry as read/unread
   */
  async markAsRead(id: string, isRead: boolean, userId: string) {
    const entry = await this.prisma.inboxEntry.findUnique({
      where: { id },
    });

    if (!entry) {
      throw new NotFoundException(`Inbox entry with ID ${id} not found`);
    }

    return this.prisma.inboxEntry.update({
      where: { id },
      data: {
        is_read: isRead,
        // Set reviewer if marking as read for the first time
        ...(isRead && !entry.reviewed_by && { reviewed_by: userId }),
      },
    });
  }

  /**
   * Bulk mark as read
   */
  async bulkMarkAsRead(ids: string[], userId: string) {
    const result = await this.prisma.inboxEntry.updateMany({
      where: {
        id: { in: ids },
        is_read: false, // Only update unread ones
      },
      data: {
        is_read: true,
        reviewed_by: userId,
      },
    });

    return {
      success: true,
      updated: result.count,
    };
  }

  /**
   * Take action on inbox entry (approve/reject)
   */
  async takeAction(id: string, dto: InboxActionDto, userId: string) {
    const entry = await this.prisma.inboxEntry.findUnique({
      where: { id },
      include: {
        source_user: true,
        dokumen: true,
        perkara: true,
      },
    });

    if (!entry) {
      throw new NotFoundException(`Inbox entry with ID ${id} not found`);
    }

    const updatedEntry = await this.prisma.inboxEntry.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        action: dto.action,
        action_note: dto.note,
        reviewed_by: userId,
        reviewed_at: new Date(),
        is_read: true,
      },
      include: {
        source_user: {
          select: {
            id: true,
            nama_lengkap: true,
            email: true,
          },
        },
        reviewer: {
          select: {
            nama_lengkap: true,
          },
        },
        dokumen: {
          select: {
            nama_dokumen: true,
          },
        },
        perkara: {
          select: {
            nomor_perkara: true,
          },
        },
      },
    });

    // TODO: Send notification to client
    // await this.notificationService.sendToClient({
    //   user_id: entry.source_user_id,
    //   type: 'DOCUMENT_REVIEWED',
    //   message: `Dokumen Anda ${dto.action === 'APPROVED' ? 'disetujui' : 'ditolak'}`,
    //   data: { inbox_id: id, action: dto.action, note: dto.note }
    // });

    return updatedEntry;
  }

  /**
   * Archive inbox entry
   */
  async archiveEntry(id: string, userId: string) {
    const entry = await this.prisma.inboxEntry.findUnique({
      where: { id },
    });

    if (!entry) {
      throw new NotFoundException(`Inbox entry with ID ${id} not found`);
    }

    return this.prisma.inboxEntry.update({
      where: { id },
      data: {
        status: 'ARCHIVED',
        archived_at: new Date(),
        is_read: true,
        ...(entry.reviewed_by ? {} : { reviewed_by: userId }),
      },
    });
  }

  /**
   * Bulk archive
   */
  async bulkArchive(ids: string[], userId: string) {
    const result = await this.prisma.inboxEntry.updateMany({
      where: {
        id: { in: ids },
        archived_at: null,
      },
      data: {
        status: 'ARCHIVED',
        archived_at: new Date(),
        is_read: true,
      },
    });

    return {
      success: true,
      archived: result.count,
    };
  }

  /**
   * Get archived entries
   */
  async findArchived(query: InboxQueryDto) {
    const { page = 1, limit = 20, search } = query;

    const where: Prisma.InboxEntryWhereInput = {
      archived_at: { not: null },
      ...(search && {
        OR: [
          { subject: { contains: search, mode: 'insensitive' } },
          { message: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [entries, total] = await Promise.all([
      this.prisma.inboxEntry.findMany({
        where,
        include: {
          source_user: {
            select: {
              nama_lengkap: true,
              email: true,
            },
          },
          reviewer: {
            select: {
              nama_lengkap: true,
            },
          },
          perkara: {
            select: {
              nomor_perkara: true,
            },
          },
        },
        orderBy: { archived_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.inboxEntry.count({ where }),
    ]);

    return {
      data: entries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
