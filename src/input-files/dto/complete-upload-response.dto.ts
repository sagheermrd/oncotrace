import { ApiProperty } from '@nestjs/swagger';

export class CompleteUploadResponseDto {
  @ApiProperty({ format: 'uuid' })
  inputFileId!: string;

  @ApiProperty({ format: 'uuid' })
  uploadSessionId!: string;

  @ApiProperty({ example: 'UPLOADED' })
  status!: 'UPLOADED';

  @ApiProperty({ example: '104857600' })
  actualSizeBytes!: string;

  @ApiProperty({ nullable: true, type: String })
  actualChecksumSha256!: string | null;

  @ApiProperty({ format: 'date-time' })
  verifiedAt!: Date;
}