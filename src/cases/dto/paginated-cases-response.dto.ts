import { ApiProperty } from '@nestjs/swagger';
import { CaseResponseDto } from './case-response.dto.js';

export class CasesPageMetadataDto {
  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: true })
  hasNextPage!: boolean;

  @ApiProperty({
    example:
      'eyJjcmVhdGVkQXQiOiIyMDI2LTEwLTIwVDEwOjAwOjAwLjAwMFoiLCJpZCI6IjExMTExMTExLTExMTEtNDExMS04MTExLTExMTExMTExMTExMSJ9',
    nullable: true,
    type: String,
  })
  nextCursor!: string | null;
}

export class PaginatedCasesResponseDto {
  @ApiProperty({ type: () => [CaseResponseDto] })
  items!: CaseResponseDto[];

  @ApiProperty({ type: () => CasesPageMetadataDto })
  pageInfo!: CasesPageMetadataDto;
}
