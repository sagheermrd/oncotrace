import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CompleteUploadDto {
  @ApiProperty({
    format: 'uuid',
    description: 'The upload session returned by the upload URL endpoint',
  })
  @IsUUID()
  uploadSessionId!: string;
}