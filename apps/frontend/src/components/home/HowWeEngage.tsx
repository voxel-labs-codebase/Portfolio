import { ENGAGEMENT } from '../../content/services';

/** Desktop positions: 01 on top, 02 and 03 in the middle, 04 at the bottom. Rows are 250px tall with 90px between. */
const PLACE = [
  'lg:top-0 lg:left-[32%]',
  'lg:top-[340px] lg:left-0',
  'lg:top-[340px] lg:left-[64%]',
  'lg:top-[680px] lg:left-[32%]',
];

/** Dotted curve plus arrowhead, drawn on a 1200 x 930 grid that matches PLACE. */
const ARROWS = [
  { curve: 'M374 125 C 260 125, 216 205, 216 324', head: 'M205 316 L216 329 L227 316' },
  { curve: 'M442 415 C 620 415, 580 515, 750 515', head: 'M743 504 L756 515 L743 526' },
  { curve: 'M984 600 C 984 730, 940 805, 834 805', head: 'M841 794 L828 805 L841 816' },
];

const dotted = { strokeWidth: 3, strokeLinecap: 'round', strokeDasharray: '0 9', vectorEffect: 'non-scaling-stroke' } as const;
const solid = { strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round', vectorEffect: 'non-scaling-stroke' } as const;

/** Discovery, proof of concept, pilot, deployment: a flow chart on desktop, a single column on smaller screens. */
export default function HowWeEngage({ id = 'how-we-work' }: { id?: string }) {
  return (
    <section id={id} className="relative w-full flex flex-col items-center pt-24 md:pt-32 px-6 md:px-10">
      <div className="container-site flex flex-col gap-12">
        <div className="flex flex-col gap-4 animate-fade-in-up">
          <h2 className="h-section">How we engage</h2>
          <p className="lead">
            Small, measurable steps. Each stage has a clear deliverable and you decide whether to continue, so you never
            pay for a full roll-out before the idea is proven on your own data.
          </p>
        </div>

        <div className="relative lg:h-[930px]">
          <svg aria-hidden="true" viewBox="0 0 1200 930" preserveAspectRatio="none" fill="none" className="hidden lg:block absolute inset-0 w-full h-full stroke-accent">
            {ARROWS.map(({ curve, head }) => (
              <g key={curve}>
                <path d={curve} {...dotted} />
                <path d={head} {...solid} />
              </g>
            ))}
          </svg>

          <ol className="flex flex-col list-none m-0 p-0">
            {ENGAGEMENT.map(({ step, title, duration, desc }, i) => (
              <li key={step} className={`flex flex-col items-center lg:absolute lg:w-[36%] lg:h-[250px] ${PLACE[i]}`}>
                {i > 0 && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 80 84"
                    fill="none"
                    className={`lg:hidden w-20 h-[84px] stroke-accent ${i % 2 === 0 ? '-scale-x-100' : ''}`}
                  >
                    <path d="M20 10 C 20 46, 60 32, 60 66" {...dotted} />
                    <path d="M51 61 L60 71 L69 61" {...solid} />
                  </svg>
                )}
                <div className="card w-full lg:h-full p-7 flex flex-col justify-center gap-3">
                  <div className="flex flex-row items-center justify-between gap-4">
                    <span className="font-mono text-accentFg text-sm tabular-nums" aria-hidden="true">{step}</span>
                    <p className="text-fgMuted text-xs font-medium uppercase tracking-[0.08em]">{duration}</p>
                  </div>
                  <h3 className="text-fg text-2xl font-semibold tracking-[-0.02em]">{title}</h3>
                  <p className="text-fgMuted text-sm xl:text-base leading-relaxed">{desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
