-- CreateEnum
CREATE TYPE "ProcessingJobStatus" AS ENUM ('QUEUED', 'PROCESSING', 'SUCCEEDED', 'FAILED');

-- CreateTable
CREATE TABLE "ProcessingJob" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "inputFileId" UUID NOT NULL,
    "status" "ProcessingJobStatus" NOT NULL DEFAULT 'QUEUED',
    "attemptNumber" INTEGER NOT NULL DEFAULT 0,
    "toolName" VARCHAR(100),
    "toolVersion" VARCHAR(100),
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "errorCode" VARCHAR(100),
    "errorMessage" VARCHAR(2000),
    "result" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProcessingJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProcessingJob_organizationId_inputFileId_createdAt_idx" ON "ProcessingJob"("organizationId", "inputFileId", "createdAt");

-- CreateIndex
CREATE INDEX "ProcessingJob_status_createdAt_idx" ON "ProcessingJob"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProcessingJob_organizationId_id_key" ON "ProcessingJob"("organizationId", "id");

-- AddForeignKey
ALTER TABLE "ProcessingJob" ADD CONSTRAINT "ProcessingJob_organizationId_inputFileId_fkey" FOREIGN KEY ("organizationId", "inputFileId") REFERENCES "InputFile"("organizationId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
