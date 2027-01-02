import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { CasesModule } from './cases/cases.module.js';
import { SamplesModule } from './samples/samples.module.ts';
import { InputFilesModule } from './input-files/input-files.module.js';
import StorageConfig from './config/storage.config.js';
import RedisConfig from './config/redis.config.js';
import { ProcessingQueueModule } from './processing/queue/processing-queue.module.ts';
import { VcfProcessingModule } from './processing/vcf-processing.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [StorageConfig, RedisConfig],
    }),
    PrismaModule,
    CasesModule,
    SamplesModule,
    InputFilesModule,
    ProcessingQueueModule,
    VcfProcessingModule,
  ],
})
export class AppModule {}
