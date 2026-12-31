import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { Job, Queue } from 'bullmq';
import {
  VCF_PROCESSING_JOB,
  VCF_PROCESSING_QUEUE_TOKEN,
} from './processing.constants.js';
import type { VcfProcessingJobData } from './processing.types.js';

@Injectable()
export class ProcessingQueueService implements OnModuleDestroy {
  constructor(
    @Inject(VCF_PROCESSING_QUEUE_TOKEN)
    private readonly queue: Queue<VcfProcessingJobData>,
  ) {}
  async enqueue(
    jobData: VcfProcessingJobData,
  ): Promise<Job<VcfProcessingJobData>> {
    return await this.queue.add(VCF_PROCESSING_JOB, jobData, {
      jobId: jobData.processingJobId,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000, // Initial delay of 5 seconds
      },
      removeOnComplete: true, // Remove the job from the queue when completed
      removeOnFail: {
        count: 5000, // Keep the last 5000 failed jobs in the queue
      },
    });
  }

  async onModuleDestroy() {
    await this.queue.close();
  }
}
