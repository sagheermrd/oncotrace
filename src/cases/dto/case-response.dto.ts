import { ApiProperty } from '@nestjs/swagger';
import { ResearchCaseStatus } from '../../generated/prisma/client.js';

export class CaseResponseDto {
  @ApiProperty({
    description: 'Unique identifier of the research case.',
    format: 'uuid',
  })
  id!: string;

  @ApiProperty({
    description: 'Name of the research case.',
    example: 'BRCA1 research case',
  })
  name!: string;

  @ApiProperty({
    description: 'Description of the research case.',
    example: 'Research cohort for BRCA1 variant analysis.',
    nullable: true,
    type: String,
  })
  description!: string | null;

  @ApiProperty({
    description: 'External reference assigned to the research case.',
    example: 'EXT-REF-001',
    nullable: true,
    type: String,
  })
  externalReference!: string | null;

  @ApiProperty({
    description: 'Current lifecycle status of the research case.',
    enum: ResearchCaseStatus,
    enumName: 'ResearchCaseStatus',
  })
  status!: ResearchCaseStatus;

  @ApiProperty({
    description: 'Date and time when the case was created.',
    type: String,
    format: 'date-time',
  })
  createdAt!: Date;

  @ApiProperty({
    description: 'Date and time when the case was last updated.',
    type: String,
    format: 'date-time',
  })
  updatedAt!: Date;
}
