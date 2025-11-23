// ===== FILE: src/modules/dokumen/dokumen.module.ts =====
import { Module } from '@nestjs/common';
import { DokumenService } from './dokumen.service';
import { DokumenController } from './dokumen.controller';
import { GoogleDriveModule } from '../google-drive/google-drive.module';
import { PerkaraModule } from '../perkara/perkara.module';
import { InboxModule } from '../inbox/inbox.module';

@Module({
  imports: [GoogleDriveModule, PerkaraModule, InboxModule], // ✅ Import inbox for client upload notifications
  controllers: [DokumenController],
  providers: [DokumenService],
  exports: [DokumenService],
})
export class DokumenModule {}
