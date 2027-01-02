import ContactContent from '../../../components/contact/ContactContent';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Contact',
  description:
    'Book a free 30-minute feasibility call with Senvis Labs or send us a message about your computer vision, robotics or machine learning project.',
  path: '/contact',
});

export default async function ContactPage(props: { searchParams: Promise<{ topic?: string }> }) {
  const searchParams = await props.searchParams;
  return <ContactContent topic={searchParams.topic} />;
}
