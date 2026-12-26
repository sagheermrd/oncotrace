
import { describe, expect, it } from 'vitest';

import { getUploadContentType } from './get-upload-content-type';

describe('getUploadContentType', () => {
  it('identifies VCF despite Windows vCard detection', () => {
    const file = new File(['##fileformat=VCFv4.2'], 'sample.vcf', {
      type: 'text/x-vcard',
    });

    expect(getUploadContentType(file)).toBe('text/vcf');
  });

  it('identifies compressed VCF', () => {
    const file = new File([], 'sample.vcf.gz');

    expect(getUploadContentType(file)).toBe('application/gzip');
  });

  it('identifies GVCF', () => {
    const file = new File([], 'sample.gvcf');

    expect(getUploadContentType(file)).toBe('text/vcf');
  });

  it('uses a fallback for unknown file types', () => {
    const file = new File([], 'sample.unknown');

    expect(getUploadContentType(file)).toBe('application/octet-stream');
  });
});
