-- CreateEnum
CREATE TYPE "InboxEntryType" AS ENUM ('CLIENT_UPLOAD', 'CLIENT_MESSAGE', 'SYSTEM_NOTIFICATION');

-- CreateEnum
CREATE TYPE "InboxStatus" AS ENUM ('PENDING', 'IN_REVIEW', 'COMPLETED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "InboxAction" AS ENUM ('APPROVED', 'REJECTED', 'ARCHIVED', 'FORWARDED');

-- CreateEnum
CREATE TYPE "InboxPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

-- CreateTable
CREATE TABLE "inbox_entries" (
    "id" TEXT NOT NULL,
    "type" "InboxEntryType" NOT NULL DEFAULT 'CLIENT_UPLOAD',
    "source_user_id" TEXT NOT NULL,
    "perkara_id" TEXT NOT NULL,
    "dokumen_id" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT,
    "metadata" JSONB,
    "status" "InboxStatus" NOT NULL DEFAULT 'PENDING',
    "priority" "InboxPriority" NOT NULL DEFAULT 'NORMAL',
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "reviewed_by" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "action" "InboxAction",
    "action_note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "archived_at" TIMESTAMP(3),

    CONSTRAINT "inbox_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "inbox_entries_source_user_id_idx" ON "inbox_entries"("source_user_id");

-- CreateIndex
CREATE INDEX "inbox_entries_reviewed_by_idx" ON "inbox_entries"("reviewed_by");

-- CreateIndex
CREATE INDEX "inbox_entries_perkara_id_idx" ON "inbox_entries"("perkara_id");

-- CreateIndex
CREATE INDEX "inbox_entries_dokumen_id_idx" ON "inbox_entries"("dokumen_id");

-- CreateIndex
CREATE INDEX "inbox_entries_status_idx" ON "inbox_entries"("status");

-- CreateIndex
CREATE INDEX "inbox_entries_is_read_idx" ON "inbox_entries"("is_read");

-- CreateIndex
CREATE INDEX "inbox_entries_created_at_idx" ON "inbox_entries"("created_at");

-- CreateIndex
CREATE INDEX "inbox_entries_type_idx" ON "inbox_entries"("type");

-- AddForeignKey
ALTER TABLE "inbox_entries" ADD CONSTRAINT "inbox_entries_source_user_id_fkey" FOREIGN KEY ("source_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inbox_entries" ADD CONSTRAINT "inbox_entries_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inbox_entries" ADD CONSTRAINT "inbox_entries_dokumen_id_fkey" FOREIGN KEY ("dokumen_id") REFERENCES "dokumen_hukum"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inbox_entries" ADD CONSTRAINT "inbox_entries_perkara_id_fkey" FOREIGN KEY ("perkara_id") REFERENCES "perkara"("id") ON DELETE CASCADE ON UPDATE CASCADE;
