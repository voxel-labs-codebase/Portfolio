import Hero from '../../components/home/Hero';
import Capabilities from '../../components/home/Capabilities';
import IndustryQuotes from '../../components/home/IndustryQuotes';
import FeaturedProjects from '../../components/home/FeaturedProjects';
import Proof from '../../components/home/Proof';
import FinalCta from '../../components/home/FinalCta';
import VoxelScene from '../../components/voxel/VoxelScene';
import type { VoxelKeyframe } from '../../components/voxel/store';
import { getFeaturedProjects } from '@/lib/projects';
import { getPublishedTestimonials } from '@/lib/testimonials';
import { pageMeta } from '@/lib/seo';
import { SITE, SITE_URL } from '@/lib/site';

export const revalidate = 300;

export const metadata = pageMeta({ description: SITE.description, path: '/' });

/** The brand cube sits beside the hero copy and scrolls away with it (see SCROLL_PATHS in VoxelStage). */
const SCENE: VoxelKeyframe[] = [{ shape: 'logoCube', x: 16, y: 0, scale: 1.6, yaw: -0.7, pitch: 0.5 }];

const ORG_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE.name,
  url: SITE_URL,
  logo: `${SITE_URL}/logo-icon.png`,
  email: SITE.email,
  telephone: SITE.phone.display,
  address: { '@type': 'PostalAddress', addressLocality: 'Colombo', addressCountry: 'LK' },
  sameAs: [SITE.social.linkedin, SITE.social.github].filter(Boolean),
};

export default async function Homepage() {
  const [featured, testimonials] = await Promise.all([getFeaturedProjects(), getPublishedTestimonials()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }} />
      <VoxelScene keyframes={SCENE} />
      <Hero />
      <Capabilities />
      {testimonials.length === 0 && <IndustryQuotes />}
      <FeaturedProjects projects={featured.map(({ updatedAt, ...p }) => p)} />
      <Proof testimonials={testimonials} />
      <FinalCta />
    </>
  );
}
