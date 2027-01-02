import { Readable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { VcfValidatorService } from './vcf-validator.service.js';

describe('VcfValidatorService', () => {
  const validator = new VcfValidatorService();

  function createStream(content: string): Readable {
    return Readable.from([content]);
  }

  const validVcf = [
    '##fileformat=VCFv4.2',
    '##source=OncoTrace',
    '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO',
    'chr1\t100\t.\tA\tG\t.\tPASS\t.',
    'chr1\t200\trs123\tC\tT\t50\tPASS\tDP=100',
  ].join('\n');

  it('validates a structurally valid VCF file', async () => {
    const result = await validator.validate(createStream(validVcf));

    expect(result.valid).toBe(true);
    expect(result.formatVersion).toBe('VCFv4.2');
    expect(result.variantCount).toBe(2);
    expect(result.sampleCount).toBe(0);
    expect(result.issues).toHaveLength(0);
  });

  it('supports sample columns and FORMAT', async () => {
    const content = [
      '##fileformat=VCFv4.3',
      '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSAMPLE_1\tSAMPLE_2',
      'chr1\t100\t.\tA\tG\t.\tPASS\t.\tGT\t0/1\t1/1',
    ].join('\n');

    const result = await validator.validate(createStream(content));

    expect(result.valid).toBe(true);
    expect(result.sampleCount).toBe(2);
    expect(result.variantCount).toBe(1);
  });

  it('rejects an empty file', async () => {
    const result = await validator.validate(createStream(''));

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain(
      'MISSING_FILE_FORMAT',
    );
    expect(result.issues.map((issue) => issue.code)).toContain(
      'MISSING_COLUMN_HEADER',
    );
  });

  it('rejects an invalid file format declaration', async () => {
    const content = [
      '##fileformat=VCFv3.0',
      '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO',
    ].join('\n');

    const result = await validator.validate(createStream(content));

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain(
      'INVALID_FILE_FORMAT',
    );
  });

  it('rejects a missing column header', async () => {
    const content = ['##fileformat=VCFv4.2', '##source=OncoTrace'].join('\n');

    const result = await validator.validate(createStream(content));

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain(
      'MISSING_COLUMN_HEADER',
    );
  });

  it('rejects an invalid column header', async () => {
    const content = [
      '##fileformat=VCFv4.2',
      '#CHROM\tPOS\tID\tREF\tALT\tFILTER\tQUAL\tINFO',
    ].join('\n');

    const result = await validator.validate(createStream(content));

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain(
      'INVALID_COLUMN_HEADER',
    );
  });

  it('rejects records with the wrong number of columns', async () => {
    const content = [
      '##fileformat=VCFv4.2',
      '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO',
      'chr1\t100\t.\tA\tG\tPASS',
    ].join('\n');

    const result = await validator.validate(createStream(content));

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain(
      'INVALID_COLUMN_COUNT',
    );
  });

  it('rejects an invalid position', async () => {
    const content = [
      '##fileformat=VCFv4.2',
      '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO',
      'chr1\tzero\t.\tA\tG\t.\tPASS\t.',
    ].join('\n');

    const result = await validator.validate(createStream(content));

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain(
      'INVALID_POSITION',
    );
  });

  it('rejects empty chromosome, REF and ALT fields', async () => {
    const content = [
      '##fileformat=VCFv4.2',
      '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO',
      '\t100\t.\t\t\t.\tPASS\t.',
    ].join('\n');

    const result = await validator.validate(createStream(content));
    const codes = result.issues.map((issue) => issue.code);

    expect(result.valid).toBe(false);
    expect(codes).toContain('EMPTY_CHROMOSOME');
    expect(codes).toContain('EMPTY_REFERENCE_ALLELE');
    expect(codes).toContain('EMPTY_ALTERNATE_ALLELE');
  });

  it('rejects records before the column header', async () => {
    const content = [
      '##fileformat=VCFv4.2',
      'chr1\t100\t.\tA\tG\t.\tPASS\t.',
      '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO',
    ].join('\n');

    const result = await validator.validate(createStream(content));

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain(
      'RECORD_BEFORE_HEADER',
    );
  });

  it('limits collected validation issues to 100', async () => {
    const invalidRecords = Array.from(
      { length: 150 },
      (_, index) => `chr1\tinvalid-${index}\t.\tA\tG\t.\tPASS\t.`,
    );

    const content = [
      '##fileformat=VCFv4.2',
      '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO',
      ...invalidRecords,
    ].join('\n');

    const result = await validator.validate(createStream(content));

    expect(result.valid).toBe(false);
    expect(result.issues).toHaveLength(100);
    expect(result.variantCount).toBe(150);
  });
});
