import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import {
  VCF_PROCESSING_QUEUE,
  VCF_PROCESSING_QUEUE_TOKEN,
} from './processing.constants.js';
import { ProcessingQueueService } from './processing-queue.service.js';
import type { VcfProcessingJobData } from './processing.types.js';

@Module({
  providers: [
    {
      provide: VCF_PROCESSING_QUEUE_TOKEN,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redis = configService.getOrThrow<{
          host: string;
          port: number;
          password?: string;
        }>('redis');

        return new Queue<VcfProcessingJobData>(VCF_PROCESSING_QUEUE, {
          connection: {
            host: redis.host,
            port: redis.port,
            password: redis.password,
          },
        });
      },
    },
    ProcessingQueueService,
  ],
  exports: [ProcessingQueueService],
})
export class ProcessingQueueModule {}
