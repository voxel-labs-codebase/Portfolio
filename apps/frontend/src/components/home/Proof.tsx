import { LinkedinLogo, Quotes } from '@phosphor-icons/react/dist/ssr';
import type { PublicTestimonial } from '../../lib/testimonials';

/**
 * Social proof: published testimonials (approved in /admin/testimonials).
 * Renders only when there are any.
 */
export default function Proof({ testimonials }: { testimonials: PublicTestimonial[] }) {
  if (testimonials.length === 0) return null;
  return (
    <section className="relative w-full bg-surface2/30 flex flex-col items-center py-24 md:py-32 px-6 md:px-10 border-b border-line/10">
      <div className="container-site flex flex-col gap-8">
        <h2 className="h-section animate-fade-in-up">What people we work with say</h2>
        <div className={`grid grid-cols-1 gap-5 ${testimonials.length > 1 ? 'md:grid-cols-2' : ''} ${testimonials.length > 2 ? 'lg:grid-cols-3' : ''}`}>
          {testimonials.map((t) => (
            <figure key={t.id} className="card p-8 flex flex-col gap-5 m-0">
              <Quotes size={28} weight="fill" className="text-accentFg" aria-hidden="true" />
              <blockquote className="text-fg text-base md:text-lg leading-relaxed m-0">{t.quote}</blockquote>
              <figcaption className="mt-auto flex items-center justify-between gap-3 text-sm">
                <span className="text-fgMuted">
                  <span className="text-fg font-semibold block">{t.name}</span>
                  {t.role}, {t.company}
                </span>
                {t.linkedinUrl && (
                  <a
                    href={t.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-fgMuted hover:text-fg shrink-0"
                    aria-label={`${t.name} on LinkedIn (opens in a new tab)`}
                  >
                    <LinkedinLogo size={20} weight="fill" aria-hidden="true" />
                  </a>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
