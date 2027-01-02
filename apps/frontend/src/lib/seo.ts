import type { Metadata } from 'next';
import { SITE } from './site';

/**
 * Per-page metadata with complete Open Graph and Twitter tags.
 * Child openGraph objects replace the parent's rather than merging, so every page
 * builds the full set here.
 */
export function pageMeta({
  title,
  description,
  path,
  image,
}: {
  title?: string;
  description: string;
  path: string;
  /** Absolute or root-relative image URL; defaults to the site card. */
  image?: string;
}): Metadata {
  const fullTitle = title ? `${title} | ${SITE.name}` : `${SITE.name}: ${SITE.tagline}`;
  const images = [image ?? '/og.png'];
  return {
    title: title ?? { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE.name,
      locale: 'en_US',
      url: path,
      title: fullTitle,
      description,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images,
    },
  };
}
