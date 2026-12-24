
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

import { InputFileType } from '../../generated/prisma/client.ts';

export class CreateInputFileDto {
  @ApiProperty({
    description: 'Original name of the sequencing or genomic file.',
    example: 'sample-001.vcf',
    maxLength: 255,
  })
  @IsString()
  @MaxLength(255)
  fileName!: string;

  @ApiProperty({
    description: 'Type of genomic input file.',
    enum: InputFileType,
    enumName: 'InputFileType',
    example: InputFileType.VCF,
  })
  @IsEnum(InputFileType)
  fileType!: InputFileType;

  @ApiPropertyOptional({
    description: 'Expected file size in bytes, represented as a string.',
    type: String,
    pattern: '^(0|[1-9]\\d{0,18})$',
    example: '1048576',
  })
  @IsOptional()
  @IsString()
  @Matches(/^(0|[1-9]\d{0,18})$/, {
    message: 'expectedSizeBytes must be a non-negative integer string',
  })
  expectedSizeBytes?: string;

  @ApiPropertyOptional({
    description: 'Expected SHA-256 checksum as a 64-character hexadecimal string.',
    type: String,
    pattern: '^[a-fA-F0-9]{64}$',
    example: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[a-fA-F0-9]{64}$/, {
    message: 'expectedChecksumSha256 must be a valid SHA-256 checksum',
  })
  expectedChecksumSha256?: string;
}
