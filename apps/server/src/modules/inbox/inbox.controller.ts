import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InboxService } from './inbox.service';
import { InboxQueryDto } from './dto/inbox-query.dto';
import { InboxActionDto, BulkIdsDto, MarkReadDto } from './dto/inbox-action.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Inbox')
@ApiBearerAuth()
@Controller('inbox')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InboxController {
  constructor(private readonly inboxService: InboxService) {}

  @Get()
  @Roles(
    UserRole.admin,
    UserRole.partner,
    UserRole.advokat,
    UserRole.paralegal,
    UserRole.staff,
  )
  @ApiOperation({ summary: 'Get inbox entries with pagination and filters' })
  @ApiResponse({ status: 200, description: 'Returns paginated inbox entries' })
  async getInboxEntries(@Query() query: InboxQueryDto) {
    return this.inboxService.findAll(query);
  }

  @Get('unread-count')
  @Roles(
    UserRole.admin,
    UserRole.partner,
    UserRole.advokat,
    UserRole.paralegal,
    UserRole.staff,
  )
  @ApiOperation({ summary: 'Get unread inbox count for badge' })
  @ApiResponse({ status: 200, description: 'Returns unread count' })
  async getUnreadCount() {
    return this.inboxService.getUnreadCount();
  }

  @Get('archived/list')
  @Roles(
    UserRole.admin,
    UserRole.partner,
    UserRole.advokat,
    UserRole.paralegal,
    UserRole.staff,
  )
  @ApiOperation({ summary: 'Get archived inbox entries' })
  @ApiResponse({ status: 200, description: 'Returns archived entries' })
  async getArchivedEntries(@Query() query: InboxQueryDto) {
    return this.inboxService.findArchived(query);
  }

  @Get(':id')
  @Roles(
    UserRole.admin,
    UserRole.partner,
    UserRole.advokat,
    UserRole.paralegal,
    UserRole.staff,
  )
  @ApiOperation({ summary: 'Get single inbox entry by ID' })
  @ApiResponse({ status: 200, description: 'Returns inbox entry details' })
  @ApiResponse({ status: 404, description: 'Inbox entry not found' })
  async getInboxEntry(@Param('id') id: string) {
    return this.inboxService.findOne(id);
  }

  @Patch(':id/read')
  @Roles(
    UserRole.admin,
    UserRole.partner,
    UserRole.advokat,
    UserRole.paralegal,
    UserRole.staff,
  )
  @ApiOperation({ summary: 'Mark inbox entry as read/unread' })
  @ApiResponse({ status: 200, description: 'Inbox entry updated' })
  @ApiResponse({ status: 404, description: 'Inbox entry not found' })
  async markAsRead(
    @Param('id') id: string,
    @Body() dto: MarkReadDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.inboxService.markAsRead(id, dto.is_read, userId);
  }

  @Patch('bulk/mark-read')
  @Roles(
    UserRole.admin,
    UserRole.partner,
    UserRole.advokat,
    UserRole.paralegal,
    UserRole.staff,
  )
  @ApiOperation({ summary: 'Bulk mark inbox entries as read' })
  @ApiResponse({ status: 200, description: 'Entries marked as read' })
  async bulkMarkAsRead(
    @Body() dto: BulkIdsDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.inboxService.bulkMarkAsRead(dto.ids, userId);
  }

  @Patch(':id/action')
  @Roles(UserRole.admin, UserRole.partner, UserRole.advokat, UserRole.paralegal)
  @ApiOperation({ summary: 'Take action on inbox entry (approve/reject)' })
  @ApiResponse({ status: 200, description: 'Action taken successfully' })
  @ApiResponse({ status: 404, description: 'Inbox entry not found' })
  async takeAction(
    @Param('id') id: string,
    @Body() dto: InboxActionDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.inboxService.takeAction(id, dto, userId);
  }

  @Patch(':id/archive')
  @Roles(
    UserRole.admin,
    UserRole.partner,
    UserRole.advokat,
    UserRole.paralegal,
    UserRole.staff,
  )
  @ApiOperation({ summary: 'Archive inbox entry' })
  @ApiResponse({ status: 200, description: 'Entry archived successfully' })
  @ApiResponse({ status: 404, description: 'Inbox entry not found' })
  async archiveEntry(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.inboxService.archiveEntry(id, userId);
  }

  @Patch('bulk/archive')
  @Roles(
    UserRole.admin,
    UserRole.partner,
    UserRole.advokat,
    UserRole.paralegal,
    UserRole.staff,
  )
  @ApiOperation({ summary: 'Bulk archive inbox entries' })
  @ApiResponse({ status: 200, description: 'Entries archived' })
  async bulkArchive(
    @Body() dto: BulkIdsDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.inboxService.bulkArchive(dto.ids, userId);
  }
}
