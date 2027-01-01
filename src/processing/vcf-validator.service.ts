import { Injectable } from '@nestjs/common';
import { createInterface } from 'node:readline';
import type { Readable } from 'node:stream';

export interface VcfValidationIssue {
  line: number;
  code: string;
  message: string;
}

export interface VcfValidationResult {
  valid: boolean;
  formatVersion: string | null;
  variantCount: number;
  sampleCount: number;
  lineCount: number;
  issues: VcfValidationIssue[];
}

const REQUIRED_COLUMNS = [
  '#CHROM',
  'POS',
  'ID',
  'REF',
  'ALT',
  'QUAL',
  'FILTER',
  'INFO',
];

const MAX_ISSUES = 100;

@Injectable()
export class VcfValidatorService {
  async validate(stream: Readable): Promise<VcfValidationResult> {
    const issues: VcfValidationIssue[] = [];

    let formatVersion: string | null = null;
    let hasFileFormat = false;
    let hasColumnHeader = false;
    let variantCount = 0;
    let sampleCount = 0;
    let lineCount = 0;
    let expectedColumnCount = 0;

    const addIssue = (line: number, code: string, message: string): void => {
      if (issues.length < MAX_ISSUES) {
        issues.push({ line, code, message });
      }
    };

    const lines = createInterface({
      input: stream,
      crlfDelay: Infinity,
    });

    try {
      for await (const rawLine of lines) {
        lineCount++;

        const line = lineCount === 1 ? rawLine.replace(/^\uFEFF/, '') : rawLine;

        if (line.length === 0) {
          continue;
        }

        // Handle meta lines
        if (line.startsWith('##')) {
          if (line.startsWith('##fileformat=')) {
            const match = /^##fileformat=(VCFv4\.\d+)$/.exec(line);

            if (!match) {
              addIssue(
                lineCount,
                'INVALID_FILE_FORMAT',
                'Expected a VCFv4.x file format declaration.',
              );
              continue;
            }

            if (hasFileFormat) {
              addIssue(
                lineCount,
                'DUPLICATE_FILE_FORMAT',
                'The file format declaration must appear only once.',
              );
              continue;
            }

            if (lineCount !== 1) {
              addIssue(
                lineCount,
                'FILE_FORMAT_NOT_FIRST',
                'The file format declaration must be the first line.',
              );
            }

            hasFileFormat = true;
            formatVersion = match[1];
          }

          continue;
        }
        // Handle column header line
        if (line.startsWith('#CHROM')) {
          if (hasColumnHeader) {
            addIssue(
              lineCount,
              'DUPLICATE_COLUMN_HEADER',
              'The VCF column header must appear only once.',
            );
            continue;
          }

          if (!hasFileFormat) {
            addIssue(
              lineCount,
              'MISSING_FILE_FORMAT',
              'The file format declaration must appear before the column header.',
            );
          }

          const columns = line.split('\t');

          const requiredColumnsMatch = REQUIRED_COLUMNS.every(
            (column, index) => columns[index] === column,
          );

          if (!requiredColumnsMatch) {
            addIssue(
              lineCount,
              'INVALID_COLUMN_HEADER',
              'The first eight columns must be #CHROM, POS, ID, REF, ALT, QUAL, FILTER, INFO.',
            );
            continue;
          }

          if (columns.length === 9) {
            addIssue(
              lineCount,
              'INVALID_SAMPLE_COLUMNS',
              'FORMAT must be followed by at least one sample column.',
            );
            continue;
          }

          if (columns.length > 8 && columns[8] !== 'FORMAT') {
            addIssue(
              lineCount,
              'INVALID_FORMAT_COLUMN',
              'The ninth column must be FORMAT when sample columns are present.',
            );
            continue;
          }

          const sampleNames = columns.slice(9);
          const uniqueSampleNames = new Set(sampleNames);

          if (
            sampleNames.some((name) => name.length === 0) ||
            uniqueSampleNames.size !== sampleNames.length
          ) {
            addIssue(
              lineCount,
              'INVALID_SAMPLE_NAMES',
              'Sample names must be non-empty and unique.',
            );
            continue;
          }

          expectedColumnCount = columns.length;
          sampleCount = sampleNames.length;
          hasColumnHeader = true;

          continue;
        }

        if (line.startsWith('#')) {
          addIssue(
            lineCount,
            'UNEXPECTED_HEADER_LINE',
            'Unexpected header line. Only metadata lines and the #CHROM column header are supported.',
          );
          continue;
        }

        if (!hasColumnHeader) {
          addIssue(
            lineCount,
            'RECORD_BEFORE_HEADER',
            'Variant records cannot appear before the #CHROM column header.',
          );
          continue;
        }

        const fields = line.split('\t');

        if (fields.length !== expectedColumnCount) {
          addIssue(
            lineCount,
            'INVALID_COLUMN_COUNT',
            `Expected ${expectedColumnCount} tab-separated columns but found ${fields.length}.`,
          );
          continue;
        }

        if (!fields[0]) {
          addIssue(
            lineCount,
            'EMPTY_CHROMOSOME',
            'The CHROM field must not be empty.',
          );
        }

        if (!/^[1-9]\d*$/.test(fields[1])) {
          addIssue(
            lineCount,
            'INVALID_POSITION',
            'The POS field must be a positive integer.',
          );
        }

        if (!fields[3]) {
          addIssue(
            lineCount,
            'EMPTY_REFERENCE_ALLELE',
            'The REF field must not be empty.',
          );
        }

        if (!fields[4]) {
          addIssue(
            lineCount,
            'EMPTY_ALTERNATE_ALLELE',
            'The ALT field must not be empty.',
          );
        }

        variantCount++;
      }
    } catch (error) {
      lines.close();
      throw error;
    }

    if (!hasFileFormat) {
      addIssue(
        1,
        'MISSING_FILE_FORMAT',
        'The VCF file format declaration is missing.',
      );
    }

    if (!hasColumnHeader) {
      addIssue(
        lineCount,
        'MISSING_COLUMN_HEADER',
        'The VCF #CHROM column header is missing.',
      );
    }

    return {
      valid: issues.length === 0,
      formatVersion,
      variantCount,
      sampleCount,
      lineCount,
      issues,
    };
  }
}
