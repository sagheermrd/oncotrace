import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  InputFileStatus,
  UploadSessionStatus,
} from '../generated/prisma/client.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { InputFilesService } from './input-files.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OBJECT_STORAGE } from '../storage/storage.constants.js';
import type { ObjectStorage } from '../storage/interfaces/object-storage.interface.js';
import storageConfig from '../config/storage.config.js';

describe('InputFilesService', () => {
  let service: InputFilesService;

  const user = {
    userId: '11111111-1111-4111-8111-111111111111',
    organizationId: '22222222-2222-4222-8222-222222222222',
  };

  const inputFileId = '33333333-3333-4333-8333-333333333333';
  const uploadSessionId = '44444444-4444-4444-8444-444444444444';

  const file = {
    id: inputFileId,
    organizationId: user.organizationId,
    storageKey: 'organizations/test/samples/test/input-files/test.vcf',
    status: InputFileStatus.UPLOADING,
    expectedSizeBytes: null as bigint | null,
    expectedChecksumSha256: null as string | null,
    actualSizeBytes: null as bigint | null,
    actualChecksumSha256: null as string | null,
    verifiedAt: null as Date | null,
  };

  const session = {
    id: uploadSessionId,
    organizationId: user.organizationId,
    inputFileId,
    status: UploadSessionStatus.INITIATED,
    expiresAt: new Date(Date.now() + 60_000),
  };

  const transactionClientMock = {
    uploadSession: {
      updateMany: vi.fn(),
    },
    inputFile: {
      updateMany: vi.fn(),
    },
  };

  const prismaMock = {
    membership: {
      findUnique: vi.fn(),
    },
    inputFile: {
      findFirst: vi.fn(),
      updateMany: vi.fn(),
    },
    uploadSession: {
      findFirst: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  const objectStorageMock = {
    createPresignedUploadUrl: vi.fn(),
    getObjectMetadata: vi.fn(),
    deleteObject: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    file.status = InputFileStatus.UPLOADING;
    file.expectedSizeBytes = null;
    file.expectedChecksumSha256 = null;
    file.actualSizeBytes = null;
    file.actualChecksumSha256 = null;
    file.verifiedAt = null;

    session.status = UploadSessionStatus.INITIATED;
    session.expiresAt = new Date(Date.now() + 60_000);

    prismaMock.membership.findUnique.mockResolvedValue({
      userId: user.userId,
      organizationId: user.organizationId,
    });

    prismaMock.inputFile.findFirst.mockResolvedValue({ ...file });
    prismaMock.uploadSession.findFirst.mockResolvedValue({ ...session });

    transactionClientMock.uploadSession.updateMany.mockResolvedValue({
      count: 1,
    });
    transactionClientMock.inputFile.updateMany.mockResolvedValue({
      count: 1,
    });

    prismaMock.uploadSession.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.inputFile.updateMany.mockResolvedValue({ count: 1 });

    prismaMock.$transaction.mockImplementation(async (operation: unknown) => {
      if (Array.isArray(operation)) {
        return Promise.all(operation);
      }

      return (
        operation as (tx: typeof transactionClientMock) => Promise<unknown>
      )(transactionClientMock);
    });

    const moduleRef = await Test.createTestingModule({
      providers: [
        InputFilesService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: OBJECT_STORAGE,
          useValue: objectStorageMock,
        },
        {
          provide: storageConfig.KEY,
          useValue: {
            uploadUrlExpiresInSeconds: 600,
          },
        },
      ],
    }).compile();

    service = moduleRef.get(InputFilesService);
  });

  it('marks the upload as failed when the object is missing', async () => {
    objectStorageMock.getObjectMetadata.mockResolvedValue(null);

    await expect(
      service.completeUpload(inputFileId, uploadSessionId, user),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);

    expect(prismaMock.uploadSession.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: uploadSessionId,
          status: UploadSessionStatus.INITIATED,
        }),
        data: {
          status: UploadSessionStatus.FAILED,
        },
      }),
    );

    expect(prismaMock.inputFile.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: inputFileId,
          status: InputFileStatus.UPLOADING,
        }),
        data: expect.objectContaining({
          status: InputFileStatus.FAILED,
          failureReason: 'Uploaded object not found in storage',
        }),
      }),
    );
  });

  it('marks the upload as failed when storage does not return the object size', async () => {
    objectStorageMock.getObjectMetadata.mockResolvedValue({
      contentLength: undefined,
      contentType: 'text/vcf',
      etag: undefined,
      checksumSha256: undefined,
      lastModified: undefined,
    });

    await expect(
      service.completeUpload(inputFileId, uploadSessionId, user),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prismaMock.uploadSession.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          status: UploadSessionStatus.FAILED,
        },
      }),
    );

    expect(prismaMock.inputFile.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: InputFileStatus.FAILED,
          failureReason: 'Storage did not return the uploaded object size',
        }),
      }),
    );
  });

  it('does not mark the upload as failed when storage metadata lookup throws', async () => {
    objectStorageMock.getObjectMetadata.mockRejectedValue(
      new Error('Storage service unavailable'),
    );

    await expect(
      service.completeUpload(inputFileId, uploadSessionId, user),
    ).rejects.toThrow('Storage service unavailable');

    expect(prismaMock.$transaction).not.toHaveBeenCalled();
    expect(prismaMock.uploadSession.updateMany).not.toHaveBeenCalled();
    expect(prismaMock.inputFile.updateMany).not.toHaveBeenCalled();
  });

  it('completes the upload when storage metadata is valid', async () => {
    objectStorageMock.getObjectMetadata.mockResolvedValue({
      contentLength: 1024,
      contentType: 'text/vcf',
      etag: '"test-etag"',
      checksumSha256: undefined,
      lastModified: new Date(),
    });

    const result = await service.completeUpload(
      inputFileId,
      uploadSessionId,
      user,
    );

    expect(result).toEqual(
      expect.objectContaining({
        inputFileId,
        uploadSessionId,
        status: InputFileStatus.UPLOADED,
        actualSizeBytes: '1024',
        actualChecksumSha256: null,
      }),
    );

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);

    expect(transactionClientMock.uploadSession.updateMany).toHaveBeenCalled();
    expect(transactionClientMock.inputFile.updateMany).toHaveBeenCalled();
  });

  it('returns the existing result when the upload is already completed', async () => {
    const verifiedAt = new Date();

    prismaMock.inputFile.findFirst.mockResolvedValue({
      ...file,
      status: InputFileStatus.UPLOADED,
      actualSizeBytes: 1024n,
      actualChecksumSha256: null,
      verifiedAt,
    });

    prismaMock.uploadSession.findFirst.mockResolvedValue({
      ...session,
      status: UploadSessionStatus.COMPLETED,
    });

    const result = await service.completeUpload(
      inputFileId,
      uploadSessionId,
      user,
    );

    expect(result).toEqual({
      inputFileId,
      uploadSessionId,
      status: InputFileStatus.UPLOADED,
      actualSizeBytes: '1024',
      actualChecksumSha256: null,
      verifiedAt,
    });

    expect(objectStorageMock.getObjectMetadata).not.toHaveBeenCalled();
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
  });

  it('marks the upload as failed when the actual size differs from the expected size', async () => {
    prismaMock.inputFile.findFirst.mockResolvedValue({
      ...file,
      expectedSizeBytes: 2048n,
    });

    objectStorageMock.getObjectMetadata.mockResolvedValue({
      contentLength: 1024,
      contentType: 'text/vcf',
      etag: '"test-etag"',
      checksumSha256: undefined,
      lastModified: new Date(),
    });

    await expect(
      service.completeUpload(inputFileId, uploadSessionId, user),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prismaMock.uploadSession.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { status: UploadSessionStatus.FAILED },
      }),
    );

    expect(prismaMock.inputFile.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: InputFileStatus.FAILED,
          failureReason: 'Uploaded file size does not match expected size',
        }),
      }),
    );
  });

  it('marks the upload as failed when the expected SHA-256 is unavailable from storage', async () => {
    prismaMock.inputFile.findFirst.mockResolvedValue({
      ...file,
      expectedChecksumSha256: 'a'.repeat(64),
    });

    objectStorageMock.getObjectMetadata.mockResolvedValue({
      contentLength: 1024,
      contentType: 'text/vcf',
      etag: '"test-etag"',
      checksumSha256: undefined,
      lastModified: new Date(),
    });

    await expect(
      service.completeUpload(inputFileId, uploadSessionId, user),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prismaMock.inputFile.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: InputFileStatus.FAILED,
          failureReason: 'Storage did not provide a SHA-256 checksum',
        }),
      }),
    );
  });

  it('marks the upload as failed when the SHA-256 checksum does not match', async () => {
    prismaMock.inputFile.findFirst.mockResolvedValue({
      ...file,
      expectedChecksumSha256: 'a'.repeat(64),
    });

    // Base64-encoded SHA-256 digest that differs from the expected checksum.
    const actualChecksum = Buffer.from('b'.repeat(64), 'hex').toString(
      'base64',
    );

    objectStorageMock.getObjectMetadata.mockResolvedValue({
      contentLength: 1024,
      contentType: 'text/vcf',
      etag: '"test-etag"',
      checksumSha256: actualChecksum,
      lastModified: new Date(),
    });

    await expect(
      service.completeUpload(inputFileId, uploadSessionId, user),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prismaMock.inputFile.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: InputFileStatus.FAILED,
          failureReason:
            'Uploaded file checksum does not match expected checksum',
        }),
      }),
    );
  });

  describe('reconcileUpload', () => {
    it('finds the latest initiated session and delegates to completeUpload', async () => {
      const completedResult = {
        inputFileId,
        uploadSessionId,
        status: InputFileStatus.UPLOADED,
        actualSizeBytes: '1024',
        actualChecksumSha256: null,
        verifiedAt: new Date(),
      };
      const completeSpy = vi
        .spyOn(service, 'completeUpload')
        .mockResolvedValue(completedResult);

      await expect(
        service.reconcileUpload(inputFileId, user),
      ).resolves.toEqual(completedResult);

      expect(prismaMock.uploadSession.findFirst).toHaveBeenCalledWith({
        where: {
          inputFileId,
          organizationId: user.organizationId,
          status: UploadSessionStatus.INITIATED,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
      expect(completeSpy).toHaveBeenCalledWith(
        inputFileId,
        uploadSessionId,
        user,
      );
    });

    it('returns the existing completed result when the file is already uploaded', async () => {
      const verifiedAt = new Date();
      const completedResult = {
        inputFileId,
        uploadSessionId,
        status: InputFileStatus.UPLOADED,
        actualSizeBytes: '1024',
        actualChecksumSha256: null,
        verifiedAt,
      };

      prismaMock.inputFile.findFirst.mockResolvedValue({
        ...file,
        status: InputFileStatus.UPLOADED,
        actualSizeBytes: 1024n,
        actualChecksumSha256: null,
        verifiedAt,
      });
      prismaMock.uploadSession.findFirst.mockResolvedValue({
        ...session,
        status: UploadSessionStatus.COMPLETED,
      });
      const completeSpy = vi
        .spyOn(service, 'completeUpload')
        .mockResolvedValue(completedResult);

      await expect(
        service.reconcileUpload(inputFileId, user),
      ).resolves.toEqual(completedResult);

      expect(prismaMock.uploadSession.findFirst).toHaveBeenCalledWith({
        where: {
          inputFileId,
          organizationId: user.organizationId,
          status: UploadSessionStatus.COMPLETED,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
      expect(completeSpy).toHaveBeenCalledWith(
        inputFileId,
        uploadSessionId,
        user,
      );
    });

    it('throws ConflictException when uploading has no active session', async () => {
      prismaMock.uploadSession.findFirst.mockResolvedValue(null);

      await expect(
        service.reconcileUpload(inputFileId, user),
      ).rejects.toBeInstanceOf(ConflictException);

      expect(prismaMock.uploadSession.findFirst).toHaveBeenCalledWith({
        where: {
          inputFileId,
          organizationId: user.organizationId,
          status: UploadSessionStatus.INITIATED,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });

    it('throws ConflictException when the file is neither uploading nor uploaded', async () => {
      prismaMock.inputFile.findFirst.mockResolvedValue({
        ...file,
        status: InputFileStatus.REGISTERED,
      });

      await expect(
        service.reconcileUpload(inputFileId, user),
      ).rejects.toBeInstanceOf(ConflictException);

      expect(prismaMock.uploadSession.findFirst).not.toHaveBeenCalled();
    });

    it('throws NotFoundException for a file outside the organization or not found', async () => {
      prismaMock.inputFile.findFirst.mockResolvedValue(null);

      await expect(
        service.reconcileUpload(inputFileId, user),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(prismaMock.inputFile.findFirst).toHaveBeenCalledWith({
        where: {
          id: inputFileId,
          organizationId: user.organizationId,
        },
      });
      expect(prismaMock.uploadSession.findFirst).not.toHaveBeenCalled();
    });
  });
});
