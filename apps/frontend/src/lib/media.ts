/**
 * Project images live in a private Filebase bucket. Instead of pre-signed URLs
 * (which expire after an hour and break cached pages and shared links), images
 * are served through our own /media route, which streams from the bucket and is
 * cached by the CDN. Object keys are unique per upload, so URLs never go stale.
 */

const MEDIA_PREFIX = '/media/';

/** Object key from a stored image URL (bucket URL, signed URL or /media path), or null. */
export function mediaKey(url: string): string | null {
  if (!url) return null;
  if (url.startsWith(MEDIA_PREFIX)) return decodeURIComponent(url.slice(MEDIA_PREFIX.length).split('?')[0]);
  try {
    const u = new URL(url);
    if (!u.hostname.includes('filebase')) return null;
    let key = decodeURIComponent(u.pathname.slice(1));
    const bucket = process.env.S3_BUCKET_NAME;
    if (bucket && key.startsWith(`${bucket}/`)) key = key.slice(bucket.length + 1);
    return key || null;
  } catch {
    return null;
  }
}

/** Stable, public URL for a stored image. Non-bucket URLs (e.g. IPFS gateways) pass through. */
export function mediaUrl(url: string): string {
  const key = mediaKey(url);
  return key ? `${MEDIA_PREFIX}${key.split('/').map(encodeURIComponent).join('/')}` : url;
}

export function withMediaUrls<T extends { images?: string[] | null }>(project: T): T {
  return { ...project, images: (project.images ?? []).map(mediaUrl) };
}
