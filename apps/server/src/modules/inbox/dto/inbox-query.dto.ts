import { IsOptional, IsString, IsBoolean, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum InboxEntryTypeEnum {
  CLIENT_UPLOAD = 'CLIENT_UPLOAD',
  CLIENT_MESSAGE = 'CLIENT_MESSAGE',
  SYSTEM_NOTIFICATION = 'SYSTEM_NOTIFICATION',
}

export enum InboxStatusEnum {
  PENDING = 'PENDING',
  IN_REVIEW = 'IN_REVIEW',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
}

export class InboxQueryDto {
  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;

  @ApiPropertyOptional({ enum: InboxStatusEnum, description: 'Filter by status' })
  @IsOptional()
  @IsEnum(InboxStatusEnum)
  status?: InboxStatusEnum;

  @ApiPropertyOptional({ description: 'Filter by read status' })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_read?: boolean;

  @ApiPropertyOptional({ enum: InboxEntryTypeEnum, description: 'Filter by type' })
  @IsOptional()
  @IsEnum(InboxEntryTypeEnum)
  type?: InboxEntryTypeEnum;

  @ApiPropertyOptional({ description: 'Filter by perkara ID' })
  @IsOptional()
  @IsString()
  perkara_id?: string;

  @ApiPropertyOptional({ description: 'Search in subject and message' })
  @IsOptional()
  @IsString()
  search?: string;
}
