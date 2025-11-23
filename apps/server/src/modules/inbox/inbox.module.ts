import { Module } from '@nestjs/common';
import { InboxController } from './inbox.controller';
import { InboxService } from './inbox.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [InboxController],
  providers: [InboxService],
  exports: [InboxService], // Export service untuk digunakan di dokumen module
})
export class InboxModule {}
