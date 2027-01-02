import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getS3Client } from '@/lib/s3';

export const dynamic = 'force-dynamic';

const ALLOWED_PREFIX = 'projects/';
const SAFE_KEY = /^[A-Za-z0-9/_.-]+$/;

// GET /media/projects/<file> — streams a project image from the private bucket.
// Keys are unique per upload, so the response is cached for a year by browsers and the CDN.
export async function GET(_request: Request, props: { params: Promise<{ key: string[] }> }) {
  const params = await props.params;
  const key = params.key.join('/');
  if (!key.startsWith(ALLOWED_PREFIX) || !SAFE_KEY.test(key) || key.includes('..')) {
    return new Response('Not found', { status: 404 });
  }

  const client = getS3Client();
  if (!client) return new Response('Storage not configured', { status: 503 });

  try {
    const object = await client.send(new GetObjectCommand({ Bucket: process.env.S3_BUCKET_NAME!, Key: key }));
    if (!object.Body) return new Response('Not found', { status: 404 });
    return new Response(object.Body.transformToWebStream(), {
      headers: {
        'Content-Type': object.ContentType || 'application/octet-stream',
        ...(object.ContentLength ? { 'Content-Length': String(object.ContentLength) } : {}),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  } catch (err: any) {
    const status = err?.$metadata?.httpStatusCode;
    if (status === 404 || err?.name === 'NoSuchKey') return new Response('Not found', { status: 404 });
    console.error('Media fetch failed:', key, err);
    return new Response('Upstream error', { status: 502 });
  }
}
