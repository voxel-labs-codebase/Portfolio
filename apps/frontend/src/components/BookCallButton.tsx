import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { SITE } from '../lib/site';

export const BOOK_CALL_LABEL = 'Book a free 30-minute feasibility call';

/** Primary CTA: opens the booking page when one is configured, otherwise the contact form. */
export default function BookCallButton({
  className = 'btn btn-primary',
  label = BOOK_CALL_LABEL,
  arrowSize = 16,
}: {
  className?: string;
  label?: string;
  arrowSize?: number;
}) {
  const content = (
    <>
      {label}
      <ArrowRight size={arrowSize} weight="bold" className="btn-arrow" aria-hidden="true" />
    </>
  );
  return SITE.bookingUrl ? (
    <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <Link href="/contact?topic=feasibility-call" className={className}>
      {content}
    </Link>
  );
}
