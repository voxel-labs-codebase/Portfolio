import type { CSSProperties } from 'react';
import { INDUSTRY_QUOTES } from '../../lib/site';

/** Copies of the list in each track. The loop shifts by one copy, so the rest must fill the widest screens. */
const COPIES = 3;

const HALF = Math.ceil(INDUSTRY_QUOTES.length / 2);

/** Different speeds keep the rows out of step; the negative delay starts the second row part way through. */
const ROWS = [
  { quotes: INDUSTRY_QUOTES.slice(0, HALF), duration: '80s', delay: '0s' },
  { quotes: INDUSTRY_QUOTES.slice(HALF), duration: '108s', delay: '-41s' },
];

/**
 * Quotes from tech leaders drifting slowly from right to left, a stand-in until real testimonials arrive.
 * A row pauses on hover, and scrolls by hand with reduced motion.
 */
export default function IndustryQuotes() {
  return (
    <section className="relative w-full flex flex-col gap-12 py-24 md:py-32 border-b border-line/10 overflow-hidden">
      <div className="w-full px-6 md:px-10">
        <h2 className="container-site h-section">Where the industry is heading</h2>
      </div>
      <div className="flex flex-col gap-6">
        {ROWS.map(({ quotes, duration, delay }, row) => (
          <div key={row} className="quote-marquee" style={{ '--quote-duration': duration, '--quote-delay': delay } as CSSProperties}>
            <div className="quote-track">
              {Array.from({ length: COPIES }, (_, copy) => (
                <ul key={copy} aria-hidden={copy > 0 || undefined} className="flex flex-row shrink-0 gap-10 pr-10 md:gap-24 md:pr-24 list-none m-0 p-0">
                  {quotes.map((q) => (
                    <li key={q.quote} className="shrink-0 flex">
                      <QuoteCard {...q} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function QuoteCard({ quote, name, role }: { quote: string; name: string; role: string }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('');
  return (
    <figure className="w-[min(84vw,490px)] m-0 p-7 md:p-8 flex flex-col gap-6 rounded-xl bg-surface border border-line/10">
      <blockquote className="m-0 text-fg text-base md:text-lg leading-relaxed">&ldquo;{quote}&rdquo;</blockquote>
      <figcaption className="mt-auto flex items-center gap-3">
        <span aria-hidden className="w-11 h-11 shrink-0 rounded-full bg-surface2 text-fgMuted text-sm font-semibold flex items-center justify-center">
          {initials}
        </span>
        <span className="text-sm">
          <span className="block text-fg font-semibold">{name}</span>
          <span className="block text-fgMuted">{role}</span>
        </span>
      </figcaption>
    </figure>
  );
}
