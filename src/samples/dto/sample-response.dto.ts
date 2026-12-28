import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { InputFileResponseDto } from '../../input-files/dto/input-file-response.dto.js';

export class SampleResponseDto {
  @ApiProperty({
    format: 'uuid',
    example: '33333333-3333-4333-8333-333333333333',
  })
  id!: string;

  @ApiProperty({
    format: 'uuid',
    example: '22222222-2222-4222-8222-222222222222',
  })
  organizationId!: string;

  @ApiProperty({
    format: 'uuid',
    example: '44444444-4444-4444-8444-444444444444',
  })
  caseId!: string;

  @ApiProperty({ example: 'SAMPLE-001' })
  externalId!: string;

  @ApiProperty({ example: 'TUMOR' })
  sampleType!: string;

  @ApiProperty({
    enum: ['REGISTERED', 'READY', 'ARCHIVED'],
    example: 'REGISTERED',
  })
  status!: string;

  @ApiProperty({ format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt!: Date;

  @ApiPropertyOptional({
    type: () => [InputFileResponseDto],
    description: 'Input files registered for this sample.',
  })
  inputFiles?: InputFileResponseDto[];
}
