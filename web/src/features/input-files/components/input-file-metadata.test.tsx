import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import { InputFileMetadata } from './input-file-metadata';
import type { components } from '@/lib/api/schema.js';

type InputFile = components['schemas']['InputFileResponseDto'];

const baseInputFile: InputFile = {
  id: 'input-file-001',
  fileName: 'sample.vcf',
  fileType: 'VCF',
  expectedSizeBytes: '1048576',
  expectedChecksumSha256: 'a'.repeat(64),
  actualSizeBytes: null,
  actualChecksumSha256: null,
  verifiedAt: null,
  failureReason: null,
  status: 'REGISTERED',
  createdAt: '2026-12-28T10:00:00.000Z',
  updatedAt: '2026-12-28T10:00:00.000Z',
};

describe('InputFileMetadata', () => {
  it('renders registered file metadata', () => {
    render(<InputFileMetadata inputFile={baseInputFile} />);

    expect(screen.getByText('sample.vcf')).toBeInTheDocument();
    expect(screen.getByText('VCF')).toBeInTheDocument();
    expect(screen.getByText('1.00 MB')).toBeInTheDocument();

    expect(
      screen.getByText('Registered', { selector: 'dt' }),
    ).toBeInTheDocument();

    expect(screen.getByText('Expected SHA-256')).toBeInTheDocument();

    expect(screen.getByText('Not verified')).toBeInTheDocument();
  });

  it('handles missing expected size and checksum', () => {
    const inputFile: InputFile = {
      ...baseInputFile,
      expectedSizeBytes: null,
      expectedChecksumSha256: null,
    };

    render(<InputFileMetadata inputFile={inputFile} />);

    expect(screen.getByText('Not specified')).toBeInTheDocument();
    expect(screen.getByText('Not provided')).toBeInTheDocument();
  });

  it('renders actual size and verification date for an uploaded file', () => {
    const inputFile: InputFile = {
      ...baseInputFile,
      actualSizeBytes: '2097152',
      actualChecksumSha256: 'b'.repeat(64),
      verifiedAt: '2026-12-28T11:30:00.000Z',
      status: 'UPLOADED',
    };

    render(<InputFileMetadata inputFile={inputFile} />);

    expect(screen.getByText('2.00 MB')).toBeInTheDocument();

    expect(screen.getByText('Storage verified')).toBeInTheDocument();

    expect(screen.getByText('28 Dec 2026, 12:30')).toBeInTheDocument();
  });

  it('displays the actual SHA-256 checksum', () => {
    const checksum = 'b'.repeat(64);

    render(
      <InputFileMetadata
        inputFile={{
          ...baseInputFile,
          actualChecksumSha256: checksum,
          status: 'UPLOADED',
        }}
      />,
    );

    expect(screen.getByText(checksum)).toBeInTheDocument();
  });

  it('displays the failure reason for a failed file', () => {
    render(
      <InputFileMetadata
        inputFile={{
          ...baseInputFile,
          status: 'FAILED',
          failureReason: 'Uploaded file size does not match expected size.',
        }}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'File upload or verification failed',
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Uploaded file size does not match expected size.',
    );
  });

  it('handles an uploaded file without an actual checksum', () => {
    render(
      <InputFileMetadata
        inputFile={{
          ...baseInputFile,
          actualSizeBytes: '1048576',
          actualChecksumSha256: null,
          verifiedAt: '2026-12-28T11:30:00.000Z',
          status: 'UPLOADED',
        }}
      />,
    );

    expect(screen.getAllByText('1.00 MB')).toHaveLength(2);

    expect(screen.getByText('Actual SHA-256').parentElement).toHaveTextContent(
      'Not available',
    );

    expect(screen.getByText('Storage verified')).toBeInTheDocument();
  });

  it('does not show verification details as verified for a registered file', () => {
    render(<InputFileMetadata inputFile={baseInputFile} />);

    expect(screen.getByText('Not verified')).toBeInTheDocument();

    expect(screen.getAllByText('Not available')).toHaveLength(3);
  });
});
