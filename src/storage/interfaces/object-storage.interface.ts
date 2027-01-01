import type { Readable } from 'node:stream';
export interface CreatePresignedUploadUrlInput {
  key: string;
  expiresInSeconds: number;
  contentType?: string;
  contentLength?: number;
  checksumSha256?: string;
}

export interface StoredObjectMetadata {
  contentLength: number | undefined;
  contentType: string | undefined;
  etag: string | undefined;
  checksumSha256: string | undefined;
  lastModified: Date | undefined;
}

export interface ObjectStorage {
  createPresignedUploadUrl(
    input: CreatePresignedUploadUrlInput,
  ): Promise<string>;

  getObjectMetadata(key: string): Promise<StoredObjectMetadata | null>;
  getObjectStream(key: string): Promise<Readable>;
  deleteObject(key: string): Promise<void>;
}
