import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker } from 'bullmq';
import { VCF_PROCESSING_QUEUE } from '../queue/processing.constants.ts';
import type { VcfProcessingJobData } from '../queue/processing.types.ts';
import { VcfProcessingService } from '../vcf-processing.service.ts';

@Injectable()
export class VcfProcessingWorkerService implements OnModuleDestroy {
  private readonly logger = new Logger(VcfProcessingWorkerService.name);
  private readonly worker: Worker<VcfProcessingJobData>;

  constructor(
    configService: ConfigService,
    processingService: VcfProcessingService,
  ) {
    const redis = configService.getOrThrow<{
      host: string;
      port: number;
      password?: string;
    }>('redis');

    this.worker = new Worker<VcfProcessingJobData>(
      VCF_PROCESSING_QUEUE,
      async (job) =>
        processingService.process(
          job.data,
          job.attemptsMade,
          job.opts.attempts ?? 1,
        ),
      {
        connection: {
          host: redis.host,
          port: redis.port,
          password: redis.password,
          maxRetriesPerRequest: null,
        },
      },
    );

    this.worker.on('error', (error) => {
      this.logger.error('VCF processing worker error', error.stack);
    });

    this.worker.on('failed', (job, error) => {
      this.logger.error(
        `VCF queue job ${job?.id ?? 'unknown'} failed: ${error.message}`,
      );
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker.close();
  }
}
