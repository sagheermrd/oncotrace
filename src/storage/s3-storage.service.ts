import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  GetObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import * as config from '@nestjs/config';

import storageConfig from '../config/storage.config.js';
import {
  CreatePresignedUploadUrlInput,
  ObjectStorage,
  StoredObjectMetadata,
} from './interfaces/object-storage.interface.js';
import { S3_CLIENT } from './storage.constants.js';
import { Readable } from 'stream';

function hexSha256ToBase64(hex: string): string {
  if (!/^[a-fA-F0-9]{64}$/.test(hex)) {
    throw new Error('Invalid SHA-256 checksum');
  }

  return Buffer.from(hex, 'hex').toString('base64');
}
@Injectable()
export class S3StorageService implements ObjectStorage, OnModuleDestroy {
  constructor(
    @Inject(S3_CLIENT)
    private readonly s3Client: S3Client,
    @Inject(storageConfig.KEY)
    private readonly config: config.ConfigType<typeof storageConfig>,
  ) {}

  async getObjectStream(key: string): Promise<Readable> {
    const command = new GetObjectCommand({
      Bucket: this.config.bucket,
      Key: key,
    });

    const response = await this.s3Client.send(command);
    if (!(response.Body instanceof Readable)) {
      throw new Error(
        `S3 object body is not a readable Node.js stream: ${key}`,
      );
    }

    return response.Body;
  }

  async createPresignedUploadUrl(
    input: CreatePresignedUploadUrlInput,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.config.bucket,
      Key: input.key,
      ...(input.contentType ? { ContentType: input.contentType } : {}),
      ...(input.checksumSha256
        ? {
            ChecksumAlgorithm: 'SHA256',
            ChecksumSHA256: hexSha256ToBase64(input.checksumSha256),
          }
        : {}),
    });

    return getSignedUrl(this.s3Client, command, {
      expiresIn: input.expiresInSeconds,
      // Keep the checksum as a signed HTTP header,
      // rather than moving it into the URL query string.
      unhoistableHeaders: new Set(['x-amz-checksum-sha256']),
      // Explicitly include Content-Type in the signature.
      signableHeaders: new Set(['content-type']),
    });
  }

  async getObjectMetadata(key: string): Promise<StoredObjectMetadata | null> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
        ChecksumMode: 'ENABLED',
      });

      const response = await this.s3Client.send(command);

      return {
        contentLength: response.ContentLength,
        contentType: response.ContentType,
        etag: response.ETag,
        checksumSha256: response.ChecksumSHA256,
        lastModified: response.LastModified,
      };
    } catch (error: unknown) {
      const statusCode =
        typeof error === 'object' && error !== null && '$metadata' in error
          ? (
              error as {
                $metadata?: { httpStatusCode?: number };
              }
            ).$metadata?.httpStatusCode
          : undefined;
      const errorName =
        typeof error === 'object' && error !== null && 'name' in error
          ? String((error as { name: unknown }).name)
          : undefined;

      if (statusCode === 404 || errorName === 'NotFound') {
        return null;
      }
      throw error;
    }
  }

  async deleteObject(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.config.bucket,
      Key: key,
    });

    await this.s3Client.send(command);
  }

  onModuleDestroy() {
    this.s3Client.destroy();
  }
}
