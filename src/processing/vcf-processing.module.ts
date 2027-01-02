import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module.js';
import { VcfProcessingWorkerService } from './worker/vcf-processing-worker.service.ts';
import { VcfValidatorService } from './validator/vcf-validator.service.ts';
import { VcfProcessingService } from './vcf-processing.service.ts';

@Module({
  imports: [StorageModule],
  providers: [
    VcfValidatorService,
    VcfProcessingService,
    VcfProcessingWorkerService,
  ],
})
export class VcfProcessingModule {}
