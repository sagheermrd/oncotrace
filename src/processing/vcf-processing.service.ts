import { Injectable, Logger } from '@nestjs/common';
import { UnrecoverableError } from 'bullmq';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OBJECT_STORAGE } from '../storage/storage.constants.js';
import { Inject } from '@nestjs/common';
import type { ObjectStorage } from '../storage/interfaces/object-storage.interface.js';
import type { VcfProcessingJobData } from './queue/processing.types.ts';
import {
  VcfValidatorService,
  type VcfValidationResult,
} from './validator/vcf-validator.service.ts';

function toPrismaJson(result: VcfValidationResult): Prisma.InputJsonValue {
  return {
    valid: result.valid,
    formatVersion: result.formatVersion,
    variantCount: result.variantCount,
    sampleCount: result.sampleCount,
    lineCount: result.lineCount,
    issues: result.issues.map((issue) => ({
      line: issue.line,
      code: issue.code,
      message: issue.message,
    })),
  };
}

@Injectable()
export class VcfProcessingService {
  private readonly logger = new Logger(VcfProcessingService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(OBJECT_STORAGE)
    private readonly storage: ObjectStorage,
    private readonly validator: VcfValidatorService,
  ) {}

  async process(
    data: VcfProcessingJobData,
    attemptsMade: number,
    maxAttempts: number,
  ): Promise<void> {
    const { processingJobId, organizationId, inputFileId } = data;

    const processingJob = await this.prisma.processingJob.findUnique({
      where: {
        organizationId_id: {
          organizationId,
          id: processingJobId,
        },
      },
      include: {
        inputFile: true,
      },
    });

    if (!processingJob || processingJob.inputFileId !== inputFileId) {
      throw new UnrecoverableError(
        'The processing job or its input file could not be found.',
      );
    }

    if (
      processingJob.status === 'SUCCEEDED' ||
      processingJob.status === 'FAILED'
    ) {
      return;
    }

    if (
      processingJob.inputFile.fileType !== 'VCF' ||
      !['UPLOADED', 'VALIDATING'].includes(processingJob.inputFile.status)
    ) {
      throw new UnrecoverableError(
        'The input file is not eligible for VCF validation.',
      );
    }

    await this.prisma.$transaction([
      this.prisma.processingJob.update({
        where: {
          organizationId_id: {
            organizationId,
            id: processingJobId,
          },
        },
        data: {
          status: 'PROCESSING',
          attemptNumber: { increment: 1 },
          startedAt: new Date(),
          completedAt: null,
          errorCode: null,
          errorMessage: null,
        },
      }),
      this.prisma.inputFile.update({
        where: {
          organizationId_id: {
            organizationId,
            id: inputFileId,
          },
        },
        data: {
          status: 'VALIDATING',
        },
      }),
    ]);

    try {
      const stream = await this.storage.getObjectStream(
        processingJob.inputFile.storageKey,
      );

      const result = await this.validator.validate(stream);

      if (!result.valid) {
        await this.prisma.$transaction([
          this.prisma.processingJob.update({
            where: {
              organizationId_id: {
                organizationId,
                id: processingJobId,
              },
            },
            data: {
              status: 'FAILED',
              completedAt: new Date(),
              toolName: 'oncotrace-vcf-validator',
              errorCode: 'VCF_VALIDATION_FAILED',
              errorMessage: 'The VCF file failed structural validation.',
              result: toPrismaJson(result),
            },
          }),
          this.prisma.inputFile.update({
            where: {
              organizationId_id: {
                organizationId,
                id: inputFileId,
              },
            },
            data: {
              status: 'FAILED',
            },
          }),
        ]);

        throw new UnrecoverableError(
          'The VCF file failed structural validation.',
        );
      }

      await this.prisma.$transaction([
        this.prisma.processingJob.update({
          where: {
            organizationId_id: {
              organizationId,
              id: processingJobId,
            },
          },
          data: {
            status: 'SUCCEEDED',
            completedAt: new Date(),
            toolName: 'oncotrace-vcf-validator',
            errorCode: null,
            errorMessage: null,
            result: toPrismaJson(result),
          },
        }),
        this.prisma.inputFile.update({
          where: {
            organizationId_id: {
              organizationId,
              id: inputFileId,
            },
          },
          data: {
            status: 'VALIDATED',
          },
        }),
      ]);

      this.logger.log(`VCF validation succeeded for input file ${inputFileId}`);
    } catch (error) {
      if (error instanceof UnrecoverableError) {
        throw error;
      }

      const message =
        error instanceof Error ? error.message : 'Unknown processing error';

      const isFinalAttempt = attemptsMade + 1 >= maxAttempts;

      if (isFinalAttempt) {
        await this.prisma.$transaction([
          this.prisma.processingJob.update({
            where: {
              organizationId_id: {
                organizationId,
                id: processingJobId,
              },
            },
            data: {
              status: 'FAILED',
              completedAt: new Date(),
              errorCode: 'VCF_PROCESSING_ERROR',
              errorMessage: message.slice(0, 2000),
            },
          }),
          this.prisma.inputFile.update({
            where: {
              organizationId_id: {
                organizationId,
                id: inputFileId,
              },
            },
            data: {
              status: 'FAILED',
            },
          }),
        ]);
      } else {
        await this.prisma.processingJob.update({
          where: {
            organizationId_id: {
              organizationId,
              id: processingJobId,
            },
          },
          data: {
            status: 'QUEUED',
            errorCode: 'VCF_PROCESSING_RETRY',
            errorMessage: message.slice(0, 2000),
          },
        });
      }

      throw error;
    }
  }
}
