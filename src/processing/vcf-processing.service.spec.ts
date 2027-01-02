import { Readable } from 'node:stream';
import { UnrecoverableError } from 'bullmq';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { ObjectStorage } from '../storage/interfaces/object-storage.interface.js';
import { VcfProcessingService } from './vcf-processing.service.js';
import type { VcfProcessingJobData } from './queue/processing.types.ts';
import type { VcfValidationResult } from './validator/vcf-validator.service.ts';

const jobData: VcfProcessingJobData = {
  processingJobId: 'processing-job-1',
  organizationId: 'organization-1',
  inputFileId: 'input-file-1',
};

const validResult: VcfValidationResult = {
  valid: true,
  formatVersion: 'VCFv4.2',
  variantCount: 2,
  sampleCount: 1,
  lineCount: 5,
  issues: [],
};

const invalidResult: VcfValidationResult = {
  valid: false,
  formatVersion: 'VCFv4.2',
  variantCount: 1,
  sampleCount: 0,
  lineCount: 3,
  issues: [
    {
      line: 3,
      code: 'INVALID_POSITION',
      message: 'The POS field must be a positive integer.',
    },
  ],
};

const processingJobRecord = {
  id: jobData.processingJobId,
  organizationId: jobData.organizationId,
  inputFileId: jobData.inputFileId,
  status: 'QUEUED',
  inputFile: {
    id: jobData.inputFileId,
    organizationId: jobData.organizationId,
    fileType: 'VCF',
    status: 'UPLOADED',
    storageKey: 'organizations/organization-1/input-files/file-1.vcf',
  },
};

describe('VcfProcessingService', () => {
  let service: VcfProcessingService;

  let prisma: {
    processingJob: {
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
    inputFile: {
      update: ReturnType<typeof vi.fn>;
    };
    $transaction: ReturnType<typeof vi.fn>;
  };

  let storage: {
    getObjectStream: ReturnType<typeof vi.fn>;
  };

  let validator: {
    validate: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();

    prisma = {
      processingJob: {
        findUnique: vi.fn().mockResolvedValue(processingJobRecord),
        update: vi.fn().mockResolvedValue({}),
      },
      inputFile: {
        update: vi.fn().mockResolvedValue({}),
      },
      $transaction: vi.fn(async (operations: Promise<unknown>[]) =>
        Promise.all(operations),
      ),
    };

    storage = {
      getObjectStream: vi
        .fn()
        .mockResolvedValue(Readable.from(['VCF content'])),
    };

    validator = {
      validate: vi.fn().mockResolvedValue(validResult),
    };

    service = new VcfProcessingService(
      prisma as unknown as PrismaService,
      storage as unknown as ObjectStorage,
      validator as unknown as import('./validator/vcf-validator.service.ts').VcfValidatorService,
    );
  });

  it('marks the processing job as succeeded for a valid VCF', async () => {
    await service.process(jobData, 0, 3);

    expect(storage.getObjectStream).toHaveBeenCalledWith(
      processingJobRecord.inputFile.storageKey,
    );

    expect(validator.validate).toHaveBeenCalledOnce();

    expect(prisma.processingJob.update).toHaveBeenCalledTimes(2);
    expect(prisma.inputFile.update).toHaveBeenCalledTimes(2);

    expect(prisma.processingJob.update).toHaveBeenLastCalledWith({
      where: {
        organizationId_id: {
          organizationId: jobData.organizationId,
          id: jobData.processingJobId,
        },
      },
      data: expect.objectContaining({
        status: 'SUCCEEDED',
        toolName: 'oncotrace-vcf-validator',
        result: {
          valid: true,
          formatVersion: 'VCFv4.2',
          variantCount: 2,
          sampleCount: 1,
          lineCount: 5,
          issues: [],
        },
      }),
    });

    expect(prisma.inputFile.update).toHaveBeenLastCalledWith({
      where: {
        organizationId_id: {
          organizationId: jobData.organizationId,
          id: jobData.inputFileId,
        },
      },
      data: {
        status: 'VALIDATED',
      },
    });
  });

  it('persists validation issues and fails an invalid VCF without retrying', async () => {
    validator.validate.mockResolvedValue(invalidResult);

    await expect(service.process(jobData, 0, 3)).rejects.toBeInstanceOf(
      UnrecoverableError,
    );

    expect(prisma.processingJob.update).toHaveBeenLastCalledWith({
      where: {
        organizationId_id: {
          organizationId: jobData.organizationId,
          id: jobData.processingJobId,
        },
      },
      data: expect.objectContaining({
        status: 'FAILED',
        errorCode: 'VCF_VALIDATION_FAILED',
        result: {
          valid: false,
          formatVersion: 'VCFv4.2',
          variantCount: 1,
          sampleCount: 0,
          lineCount: 3,
          issues: [
            {
              line: 3,
              code: 'INVALID_POSITION',
              message: 'The POS field must be a positive integer.',
            },
          ],
        },
      }),
    });

    expect(prisma.inputFile.update).toHaveBeenLastCalledWith({
      where: {
        organizationId_id: {
          organizationId: jobData.organizationId,
          id: jobData.inputFileId,
        },
      },
      data: {
        status: 'FAILED',
      },
    });
  });

  it('returns a temporary processing failure to QUEUED when retries remain', async () => {
    storage.getObjectStream.mockRejectedValue(
      new Error('MinIO temporarily unavailable'),
    );

    await expect(service.process(jobData, 0, 3)).rejects.toThrow(
      'MinIO temporarily unavailable',
    );

    expect(prisma.processingJob.update).toHaveBeenLastCalledWith({
      where: {
        organizationId_id: {
          organizationId: jobData.organizationId,
          id: jobData.processingJobId,
        },
      },
      data: {
        status: 'QUEUED',
        errorCode: 'VCF_PROCESSING_RETRY',
        errorMessage: 'MinIO temporarily unavailable',
      },
    });

    // The file stays VALIDATING while BullMQ schedules another attempt.
    expect(prisma.inputFile.update).toHaveBeenCalledOnce();
    expect(prisma.inputFile.update).toHaveBeenCalledWith({
      where: {
        organizationId_id: {
          organizationId: jobData.organizationId,
          id: jobData.inputFileId,
        },
      },
      data: {
        status: 'VALIDATING',
      },
    });
  });

  it('marks the job and input file as failed after the final retry', async () => {
    storage.getObjectStream.mockRejectedValue(
      new Error('MinIO is unavailable'),
    );

    // attemptsMade is 2: this is the third and final attempt.
    await expect(service.process(jobData, 2, 3)).rejects.toThrow(
      'MinIO is unavailable',
    );

    expect(prisma.processingJob.update).toHaveBeenLastCalledWith({
      where: {
        organizationId_id: {
          organizationId: jobData.organizationId,
          id: jobData.processingJobId,
        },
      },
      data: expect.objectContaining({
        status: 'FAILED',
        errorCode: 'VCF_PROCESSING_ERROR',
        errorMessage: 'MinIO is unavailable',
      }),
    });

    expect(prisma.inputFile.update).toHaveBeenLastCalledWith({
      where: {
        organizationId_id: {
          organizationId: jobData.organizationId,
          id: jobData.inputFileId,
        },
      },
      data: {
        status: 'FAILED',
      },
    });
  });

  it('does not process a job that has already succeeded', async () => {
    prisma.processingJob.findUnique.mockResolvedValue({
      ...processingJobRecord,
      status: 'SUCCEEDED',
    });

    await service.process(jobData, 0, 3);

    expect(storage.getObjectStream).not.toHaveBeenCalled();
    expect(validator.validate).not.toHaveBeenCalled();
    expect(prisma.processingJob.update).not.toHaveBeenCalled();
    expect(prisma.inputFile.update).not.toHaveBeenCalled();
  });

  it('rejects a missing processing job without accessing storage', async () => {
    prisma.processingJob.findUnique.mockResolvedValue(null);

    await expect(service.process(jobData, 0, 3)).rejects.toBeInstanceOf(
      UnrecoverableError,
    );

    expect(storage.getObjectStream).not.toHaveBeenCalled();
    expect(prisma.processingJob.update).not.toHaveBeenCalled();
  });

  it('rejects a processing job associated with a different input file', async () => {
    prisma.processingJob.findUnique.mockResolvedValue({
      ...processingJobRecord,
      inputFileId: 'different-input-file',
    });

    await expect(service.process(jobData, 0, 3)).rejects.toBeInstanceOf(
      UnrecoverableError,
    );

    expect(storage.getObjectStream).not.toHaveBeenCalled();
  });

  it('rejects an input file that is not eligible for VCF processing', async () => {
    prisma.processingJob.findUnique.mockResolvedValue({
      ...processingJobRecord,
      inputFile: {
        ...processingJobRecord.inputFile,
        status: 'REGISTERED',
      },
    });

    await expect(service.process(jobData, 0, 3)).rejects.toBeInstanceOf(
      UnrecoverableError,
    );

    expect(storage.getObjectStream).not.toHaveBeenCalled();
    expect(prisma.processingJob.update).not.toHaveBeenCalled();
  });
});
