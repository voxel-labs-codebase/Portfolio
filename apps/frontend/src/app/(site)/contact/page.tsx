import ContactContent from '../../../components/contact/ContactContent';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Contact',
  description:
    'Book a free 30-minute feasibility call with Voxel Labs or send us a message about your computer vision, robotics or machine learning project.',
  path: '/contact',
});

export default function ContactPage({ searchParams }: { searchParams: { topic?: string } }) {
  return <ContactContent topic={searchParams.topic} />;
}
