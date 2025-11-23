import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum InboxActionEnum {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class InboxActionDto {
  @ApiProperty({ enum: InboxActionEnum, description: 'Action to take (APPROVED or REJECTED)' })
  @IsEnum(InboxActionEnum)
  action: InboxActionEnum;

  @ApiPropertyOptional({ description: 'Feedback note for client' })
  @IsOptional()
  @IsString()
  note?: string;
}

export class BulkIdsDto {
  @ApiProperty({ description: 'Array of inbox entry IDs', type: [String] })
  @IsString({ each: true })
  ids: string[];
}

export class MarkReadDto {
  @ApiProperty({ description: 'Mark as read or unread' })
  is_read: boolean;
}
