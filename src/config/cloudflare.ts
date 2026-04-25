export const cloudflareConfig = {
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  streamToken: process.env.CLOUDFLARE_STREAM_TOKEN,
  streamUploadUrl: `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/stream`,
  r2: {
    accessKey: process.env.CLOUDFLARE_R2_ACCESS_KEY,
    secretKey: process.env.CLOUDFLARE_R2_SECRET_KEY,
    bucket: process.env.CLOUDFLARE_R2_BUCKET,
    endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
  },
};