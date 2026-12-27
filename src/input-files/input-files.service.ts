import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';

import {
  InputFileStatus,
  Prisma,
  UploadSessionStatus,
} from '../generated/prisma/client.js';
import { OBJECT_STORAGE } from '../storage/storage.constants.js';
import type { ObjectStorage } from '../storage/interfaces/object-storage.interface.js';
import type { AuthenticatedUser } from '../auth/types/authenticated-request.js';

import storageConfig from '../config/storage.config.js';
import type { ConfigType } from '@nestjs/config';

import {
  defaultContentType,
  isAllowedContentType,
} from './input-file-content-types.js';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateInputFileDto } from './dto/create-input-file.dto.js';

type InputFileRecord = Prisma.InputFileGetPayload<{}>;

function base64Sha256ToHex(base64: string): string {
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length !== 32) {
    throw new Error('Invalid base64-encoded SHA-256 checksum');
  }
  return buffer.toString('hex');
}

@Injectable()
export class InputFilesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(OBJECT_STORAGE)
    private readonly objectStorage: ObjectStorage,
    @Inject(storageConfig.KEY)
    private readonly storageConfiguration: ConfigType<typeof storageConfig>,
  ) {}

  private async assertMembership(userId: string, organizationId: string) {
    const membership = await this.prisma.membership.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException(
        'User does not have access to the specified organization.',
      );
    }
  }

  private async assertSampleAccess(
    organizationId: string,
    caseId: string,
    sampleId: string,
  ) {
    const sample = await this.prisma.sample.findFirst({
      where: { id: sampleId, caseId, organizationId },
      select: { id: true },
    });

    if (!sample) {
      throw new NotFoundException('Sample not found or not accessible.');
    }
  }

  private toResponseDto(file: InputFileRecord) {
    return {
      id: file.id,
      fileName: file.fileName,
      fileType: file.fileType,

      expectedSizeBytes: file.expectedSizeBytes?.toString() ?? null,

      expectedChecksumSha256: file.expectedChecksumSha256,

      actualSizeBytes: file.actualSizeBytes?.toString() ?? null,

      actualChecksumSha256: file.actualChecksumSha256,

      verifiedAt: file.verifiedAt,
      failureReason: file.failureReason,

      status: file.status,
      createdAt: file.createdAt,
      updatedAt: file.updatedAt,
    };
  }

  async createUploadUrl(
    inputFileId: string,
    user: AuthenticatedUser,
    requestedContentType?: string,
  ) {
    await this.assertMembership(user.userId, user.organizationId);

    const inputFile = await this.prisma.inputFile.findUnique({
      where: { id: inputFileId, organizationId: user.organizationId },
    });

    if (!inputFile) {
      throw new NotFoundException('Input file not found');
    }

    const contentType =
      requestedContentType ?? defaultContentType(inputFile.fileType);

    if (!isAllowedContentType(inputFile.fileType, contentType)) {
      throw new BadRequestException(
        `Content type ${contentType} is not allowed for ${inputFile.fileType}`,
      );
    }

    const expiresInSeconds =
      this.storageConfiguration.uploadUrlExpiresInSeconds ?? 600;
    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);
    // Atomically claim the file for uploading and create a session.
    const uploadFileSession = await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.inputFile.updateMany({
        where: {
          id: inputFileId,
          organizationId: user.organizationId,
          status: { in: [InputFileStatus.REGISTERED, InputFileStatus.FAILED] },
        },
        data: {
          status: InputFileStatus.UPLOADING,
          failureReason: null,
        },
      });
      if (claimed.count !== 1) {
        throw new ConflictException(
          'This input file is already uploading or cannot be uploaded in its current state',
        );
      }
      return tx.uploadSession.create({
        data: {
          organizationId: user.organizationId,
          inputFileId: inputFile.id,
          expiresAt,
        },
      });
    });

    if (!uploadFileSession) {
      throw new ConflictException(
        'Input file is already being uploaded or has been uploaded.',
      );
    }
    // Generate a URL for the backend-owned storage key.
    try {
      const uploadUrl = await this.objectStorage.createPresignedUploadUrl({
        key: inputFile.storageKey,
        expiresInSeconds,
        contentType,
        ...(inputFile.expectedChecksumSha256
          ? {
              checksumSha256: inputFile.expectedChecksumSha256,
            }
          : {}),
      });

      const requiredHeaders: Record<string, string> = {
        'Content-Type': contentType,
      };

      if (inputFile.expectedChecksumSha256) {
        requiredHeaders['x-amz-checksum-sha256'] = Buffer.from(
          inputFile.expectedChecksumSha256,
          'hex',
        ).toString('base64');
      }

      return {
        uploadSessionId: uploadFileSession.id,
        uploadUrl,
        method: 'PUT' as const,
        expiresAt,
        requiredHeaders,
      };
    } catch (error) {
      // The session exists but signing failed. Mark it failed.
      await this.prisma.$transaction([
        this.prisma.uploadSession.update({
          where: { id: uploadFileSession.id },
          data: { status: 'FAILED' },
        }),
        this.prisma.inputFile.updateMany({
          where: {
            id: inputFile.id,
            organizationId: user.organizationId,
            status: InputFileStatus.UPLOADING,
          },
          data: {
            status: InputFileStatus.FAILED,
            failureReason: 'Failed to generate upload URL',
          },
        }),
      ]);

      throw new InternalServerErrorException('Failed to generate upload URL');
    }
  }

  async createInputFile(
    organizationId: string,
    userId: string,
    caseId: string,
    sampleId: string,
    dto: CreateInputFileDto,
  ) {
    await this.assertMembership(userId, organizationId);
    await this.assertSampleAccess(organizationId, caseId, sampleId);
    const storageKey = `organizations/${organizationId}/samples/${sampleId}/input-files/${randomUUID()}`;

    if (dto.expectedSizeBytes !== undefined) {
      const size = BigInt(dto.expectedSizeBytes);
      const maxBigInt = 9223372036854775807n;

      if (size > maxBigInt) {
        throw new BadRequestException(
          'expectedSizeBytes exceeds the maximum supported file size',
        );
      }
    }

    const inputFile = await this.prisma.inputFile.create({
      data: {
        organizationId,
        sampleId,
        storageKey,
        fileName: dto.fileName,
        fileType: dto.fileType,
        expectedSizeBytes:
          dto.expectedSizeBytes !== undefined
            ? BigInt(dto.expectedSizeBytes)
            : null,
        expectedChecksumSha256:
          dto.expectedChecksumSha256?.toLowerCase() ?? null,
      },
    });

    return this.toResponseDto(inputFile);
  }

  async completeUpload(
    InputFileId: string,
    uploadSessionId: string,
    user: AuthenticatedUser,
  ) {
    await this.assertMembership(user.userId, user.organizationId);

    const file = await this.prisma.inputFile.findFirst({
      where: { id: InputFileId, organizationId: user.organizationId },
    });

    if (!file) {
      throw new NotFoundException('Input file not found');
    }

    const uploadSession = await this.prisma.uploadSession.findFirst({
      where: {
        id: uploadSessionId,
        inputFileId: file.id,
        organizationId: user.organizationId,
      },
    });

    if (!uploadSession) {
      throw new NotFoundException('Upload session not found');
    }

    if (
      uploadSession.status === UploadSessionStatus.COMPLETED &&
      file.status === InputFileStatus.UPLOADED &&
      file.verifiedAt
    ) {
      return {
        inputFileId: file.id,
        uploadSessionId: uploadSession.id,
        status: InputFileStatus.UPLOADED,
        actualSizeBytes: file.actualSizeBytes?.toString() ?? '0',
        actualChecksumSha256: file.actualChecksumSha256,
        verifiedAt: file.verifiedAt,
      };
    }

    if (uploadSession.status !== UploadSessionStatus.INITIATED) {
      throw new ConflictException('Upload session is no longer active');
    }

    if (file.status !== InputFileStatus.UPLOADING) {
      throw new ConflictException('Input file is not in the uploading state');
    }

    // Check session expiration
    if (uploadSession.expiresAt.getTime() <= Date.now()) {
      await this.prisma.$transaction([
        this.prisma.uploadSession.updateMany({
          where: {
            id: uploadSession.id,
            status: UploadSessionStatus.INITIATED,
          },
          data: { status: UploadSessionStatus.EXPIRED },
        }),
        this.prisma.inputFile.updateMany({
          where: {
            id: file.id,
            organizationId: user.organizationId,
            status: InputFileStatus.UPLOADING,
          },
          data: {
            status: InputFileStatus.FAILED,
            failureReason: 'Upload session expired',
          },
        }),
      ]);

      throw new ConflictException('Upload session has expired');
    }
    // Ask storage for authoritative metadata about the uploaded object.
    const metadata = await this.objectStorage.getObjectMetadata(
      file.storageKey,
    );

    if (!metadata) {
      await this.failUpload(
        file.id,
        uploadSession.id,
        user.organizationId,
        'Uploaded object not found in storage',
      );

      throw new ConflictException(
        'Uploaded object not found in storage. The upload may not have completed successfully.',
      );
    }

    if (metadata.contentLength === undefined) {
      await this.failUpload(
        file.id,
        uploadSession.id,
        user.organizationId,
        'Storage did not return the uploaded object size',
      );

      throw new ConflictException(
        'Storage did not return the uploaded object size',
      );
    }
    const actualSizeBytes = BigInt(metadata.contentLength);
    // 6. Verify expected size if supplied.
    if (
      file.expectedSizeBytes !== null &&
      actualSizeBytes !== file.expectedSizeBytes
    ) {
      await this.failUpload(
        file.id,
        uploadSession.id,
        user.organizationId,
        'Uploaded file size does not match expected size',
      );
      throw new ConflictException(
        'Uploaded file size does not match expected size',
      );
    }
    // 7. Verify SHA-256 if the user supplied an expected checksum.
    const actualChecksumSha256 = metadata.checksumSha256
      ? base64Sha256ToHex(metadata.checksumSha256).toLocaleLowerCase()
      : null;
    if (file.expectedChecksumSha256 && !actualChecksumSha256) {
      await this.failUpload(
        file.id,
        uploadSession.id,
        user.organizationId,
        'Storage did not provide a SHA-256 checksum',
      );
      throw new ConflictException('Unable to verify uploaded file checksum');
    }

    if (
      file.expectedChecksumSha256 &&
      actualChecksumSha256 !== file.expectedChecksumSha256
    ) {
      await this.failUpload(
        file.id,
        uploadSession.id,
        user.organizationId,
        'Uploaded file checksum does not match expected checksum',
      );
      throw new ConflictException(
        'Uploaded file checksum does not match expected checksum',
      );
    }

    // 8. Atomically complete the session and update the file.
    const verifiedAt = new Date();
    await this.prisma.$transaction(async (tx) => {
      const sessionUpdate = await tx.uploadSession.updateMany({
        where: {
          id: uploadSession.id,
          organizationId: user.organizationId,
          status: UploadSessionStatus.INITIATED,
        },
        data: {
          status: UploadSessionStatus.COMPLETED,
          completedAt: verifiedAt,
        },
      });
      if (sessionUpdate.count !== 1) {
        throw new ConflictException(
          'Upload session was already completed or changed',
        );
      }

      const inputFileUpdate = await tx.inputFile.updateMany({
        where: {
          id: file.id,
          organizationId: user.organizationId,
          status: InputFileStatus.UPLOADING,
        },
        data: {
          status: InputFileStatus.UPLOADED,
          actualSizeBytes,
          actualChecksumSha256,
          verifiedAt,
          failureReason: null,
        },
      });
      if (inputFileUpdate.count !== 1) {
        throw new ConflictException(
          'Input file was already completed or changed',
        );
      }
    });

    return {
      inputFileId: file.id,
      uploadSessionId: uploadSession.id,
      status: InputFileStatus.UPLOADED,
      actualSizeBytes: actualSizeBytes.toString(),
      actualChecksumSha256,
      verifiedAt,
    };
  }

  async reconcileUpload(inputFileId: string, user: AuthenticatedUser) {
    await this.assertMembership(user.userId, user.organizationId);

    const file = await this.prisma.inputFile.findFirst({
      where: {
        id: inputFileId,
        organizationId: user.organizationId,
      },
    });

    if (!file) {
      throw new NotFoundException('Input file not found');
    }

    // A previous completion may have succeeded even if the browser
    // never received the response. Return that result idempotently.
    const expectedSessionStatus =
      file.status === InputFileStatus.UPLOADED
        ? UploadSessionStatus.COMPLETED
        : file.status === InputFileStatus.UPLOADING
          ? UploadSessionStatus.INITIATED
          : null;

    if (!expectedSessionStatus) {
      throw new ConflictException(
        'Input file does not have an upload that needs reconciliation',
      );
    }

    const uploadSession = await this.prisma.uploadSession.findFirst({
      where: {
        inputFileId: file.id,
        organizationId: user.organizationId,
        status: expectedSessionStatus,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!uploadSession) {
      throw new ConflictException(
        'No active upload session was found for this input file',
      );
    }

    // Reuse the existing authoritative verification and completion logic.
    // This also handles expiration, missing objects, checksum validation,
    // and already-completed sessions.
    return this.completeUpload(file.id, uploadSession.id, user);
  }

  async findAllInputFiles(
    organizationId: string,
    userId: string,
    caseId: string,
    sampleId: string,
  ) {
    await this.assertMembership(userId, organizationId);
    await this.assertSampleAccess(organizationId, caseId, sampleId);

    const inputFiles = await this.prisma.inputFile.findMany({
      where: { organizationId, sampleId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return inputFiles.map((file) => this.toResponseDto(file));
  }

  async findInputFileById(
    organizationId: string,
    userId: string,
    caseId: string,
    sampleId: string,
    inputFileId: string,
  ) {
    await this.assertMembership(userId, organizationId);
    await this.assertSampleAccess(organizationId, caseId, sampleId);

    const inputFile = await this.prisma.inputFile.findFirst({
      where: { id: inputFileId, organizationId, sampleId },
    });

    if (!inputFile) {
      throw new NotFoundException('Input file not found');
    }

    return this.toResponseDto(inputFile);
  }

  private async failUpload(
    inputFileId: string,
    uploadSessionId: string,
    organizationId: string,
    reason: string,
  ): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.uploadSession.updateMany({
        where: {
          id: uploadSessionId,
          organizationId,
          status: UploadSessionStatus.INITIATED,
        },
        data: {
          status: UploadSessionStatus.FAILED,
        },
      }),
      this.prisma.inputFile.updateMany({
        where: {
          id: inputFileId,
          organizationId,
          status: InputFileStatus.UPLOADING,
        },
        data: {
          status: InputFileStatus.FAILED,
          failureReason: reason,
        },
      }),
    ]);
  }
}
