import { IsString, IsUUID, IsOptional, IsNumber, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateInboxEntryDto {
  @ApiProperty({ description: 'ID user yang upload (klien)' })
  @IsUUID()
  userId: string;

  @ApiProperty({ description: 'ID perkara terkait' })
  @IsUUID()
  perkaraId: string;

  @ApiProperty({ description: 'ID dokumen yang diupload' })
  @IsUUID()
  dokumenId: string;

  @ApiProperty({ description: 'Nama file yang diupload' })
  @IsString()
  namaFile: string;

  @ApiPropertyOptional({ description: 'Ukuran file dalam bytes' })
  @IsOptional()
  @IsNumber()
  fileSize?: number;

  @ApiPropertyOptional({ description: 'Kategori dokumen' })
  @IsOptional()
  @IsString()
  kategori?: string;

  @ApiPropertyOptional({ description: 'Catatan dari klien' })
  @IsOptional()
  @IsString()
  catatan?: string;

  @ApiPropertyOptional({ description: 'Metadata tambahan' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
