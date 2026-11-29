import { registerAs } from '@nestjs/config';

function getOptionalBoolean(
  val: string | undefined,
  defaultValue: boolean,
): boolean {
  if (val === undefined || val.trim() === '') {
    return defaultValue;
  }

  const normalizedVal = val.trim().toLowerCase();

  if (normalizedVal === 'true') {
    return true;
  }

  if (normalizedVal === 'false') {
    return false;
  }

  throw new Error('S3_FORCE_PATH_STYLE must be true or false');
}

export default registerAs('storage', () => {
  const bucket = process.env.S3_BUCKET?.trim();
  const region = process.env.S3_REGION?.trim() || 'eu-central-1';
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined;

  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim() || undefined;

  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim() || undefined;

  if (!bucket) {
    throw new Error('S3_BUCKET environment variable is required');
  }

  if (Boolean(accessKeyId) !== Boolean(secretAccessKey)) {
    throw new Error(
      'S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY must be configured together',
    );
  }

  const forcePathStyle = getOptionalBoolean(
    process.env.S3_FORCE_PATH_STYLE,
    Boolean(endpoint),
  );

  const uploadUrlExpiresInSeconds = Number(
    process.env.S3_UPLOAD_URL_EXPIRATION_SECONDS ?? 600,
  );

  if (
    !Number.isInteger(uploadUrlExpiresInSeconds) ||
    uploadUrlExpiresInSeconds < 1 ||
    uploadUrlExpiresInSeconds > 604800
  ) {
    throw new Error(
      'S3_UPLOAD_URL_EXPIRATION_SECONDS must be an integer between 1 and 604800',
    );
  }

  return {
    bucket,
    region,
    endpoint,
    accessKeyId,
    secretAccessKey,
    forcePathStyle,
    credentials:
      accessKeyId && secretAccessKey
        ? { accessKeyId, secretAccessKey }
        : undefined,
    uploadUrlExpiresInSeconds,
  };
});
