import TestimonialForm from '../../../../components/testimonials/TestimonialForm';
import { pageMeta } from '@/lib/seo';

export const metadata = {
  ...pageMeta({
    title: 'Share your experience',
    description: 'Worked with Senvis Labs? Tell us how it went.',
    path: '/testimonials/submit',
  }),
  robots: { index: false, follow: false },
};

export default function SubmitTestimonialPage() {
  return (
    <div className="relative w-full flex flex-col items-center px-6 md:px-10">
      <div className="relative z-10 w-full max-w-[760px] flex flex-col gap-10 pt-16 md:pt-24 pb-24 md:pb-32">
        <header className="flex flex-col gap-5 animate-fade-in-up">
          <h1 className="h-page">Share your experience</h1>
          <p className="lead">
            Thank you for working with us. A few sentences about what we built together helps other teams decide
            whether we are the right fit. We review every submission and confirm with you before publishing.
          </p>
        </header>
        <TestimonialForm />
      </div>
    </div>
  );
}
