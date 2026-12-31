import { S3Client } from '@aws-sdk/client-s3';

export const getS3Client = () => {
  const bucketName = process.env.S3_BUCKET_NAME;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;

  if (!bucketName || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return new S3Client({
    endpoint: process.env.S3_ENDPOINT || 'https://s3.filebase.com',
    region: 'us-east-1',
    credentials: { accessKeyId, secretAccessKey },
  });
};
