import AboutContent from '../../../components/about/AboutContent';
import Capabilities from '../../../components/home/Capabilities';
import HowWeEngage from '../../../components/home/HowWeEngage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'About',
  description:
    'Senvis Labs is a Colombo-based engineering team building computer vision, robotics and machine learning systems for manufacturing, FMCG and warehousing.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <AboutContent>
      <Capabilities id="services" title="Our services" />
      <HowWeEngage id="engagement" />
    </AboutContent>
  );
}
