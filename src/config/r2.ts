import { S3Client } from '@aws-sdk/client-s3';

const accessKey = process.env.CLOUDFLARE_R2_ACCESS_KEY;
const secretKey = process.env.CLOUDFLARE_R2_SECRET_KEY;
const endpoint  = process.env.CLOUDFLARE_R2_ENDPOINT;

if (!accessKey || !secretKey || !endpoint) {
  console.warn('[R2] WARNING: Cloudflare R2 credentials not set. Uploads will fail. Check .env');
}

export const r2Client = new S3Client({
  region: 'auto',
  endpoint: endpoint || 'https://placeholder.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId:     accessKey || 'placeholder',
    secretAccessKey: secretKey || 'placeholder',
  },
  forcePathStyle: true,
});

export const R2_BUCKET     = process.env.CLOUDFLARE_R2_BUCKET     || '24throots-assets';
export const R2_PUBLIC_URL = process.env.CLOUDFLARE_R2_PUBLIC_URL || '';