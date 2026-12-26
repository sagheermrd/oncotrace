
export function getUploadContentType(file: File): string {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith('.vcf.gz')) {
    return 'application/gzip';
  }

  if (
    fileName.endsWith('.vcf') ||
    fileName.endsWith('.gvcf')
  ) {
    return 'text/vcf';
  }

  if (fileName.endsWith('.fastq.gz')) {
    return 'application/gzip';
  }

  if (
    fileName.endsWith('.fastq') ||
    fileName.endsWith('.fq')
  ) {
    return 'application/octet-stream';
  }

  if (
    fileName.endsWith('.bam') ||
    fileName.endsWith('.cram') ||
    fileName.endsWith('.bed')
  ) {
    return 'application/octet-stream';
  }

  return file.type && file.type !== 'text/x-vcard'
    ? file.type
    : 'application/octet-stream';
}
