import { ApiProperty } from '@nestjs/swagger';

import {
  InputFileStatus,
  InputFileType,
} from '../../generated/prisma/client.ts';

export class InputFileResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  fileName!: string;

  @ApiProperty({ enum: InputFileType })
  fileType!: InputFileType;

  @ApiProperty({
    type: String,
    nullable: true,
    example: '104857600',
    description:
      'Expected file size in bytes, represented as a decimal string.',
  })
  expectedSizeBytes!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'a'.repeat(64),
  })
  expectedChecksumSha256!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: '104857600',
    description:
      'Verified actual file size in bytes, represented as a decimal string.',
  })
  actualSizeBytes!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'a'.repeat(64),
  })
  actualChecksumSha256!: string | null;

  @ApiProperty({
    type: String,
    format: 'date-time',
    nullable: true,
  })
  verifiedAt!: Date | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Uploaded file size does not match expected size.',
  })
  failureReason!: string | null;

  @ApiProperty({ enum: InputFileStatus })
  status!: InputFileStatus;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;
}
