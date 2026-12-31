'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Brain, Cpu, Robot, Scan } from '@phosphor-icons/react/dist/ssr';
import { SERVICES, type Service } from '../../content/services';

const ICONS: Record<Service['key'], typeof Robot> = { robotics: Robot, ml: Brain, vision: Scan, edge: Cpu };

/**
 * Image panels, side by side on desktop and stacked on smaller screens. One is always
 * open: hover, keyboard focus or tap opens another and reveals its description.
 * Panels stay dark in both themes, so text here uses fixed colors instead of theme tokens.
 */
export default function ServicePanels({ id }: { id: string }) {
  const [active, setActive] = useState(0);

  return (
    <ul className="w-full h-[660px] lg:h-[540px] flex flex-col lg:flex-row list-none m-0 p-0 bg-[#0b0c0e] overflow-hidden">
      {SERVICES.map(({ key, title, desc }, i) => {
        const open = i === active;
        const IconCmp = ICONS[key];
        const descId = `${id}-${key}`;
        return (
          <li
            key={key}
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i); }}
            style={{ flexGrow: open ? 3.6 : 1 }}
            className="relative basis-0 min-w-0 min-h-0 overflow-hidden border-white/15 [&:not(:last-child)]:border-b lg:[&:not(:last-child)]:border-b-0 lg:[&:not(:last-child)]:border-r transition-[flex-grow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          >
            {/* Already-small WebP, served as is: converting it on first request left panels blank for seconds. */}
            {/* Fixed-size picture, so the panel works as a window onto it and nothing rescales while it opens */}
            <div
              aria-hidden="true"
              className={`absolute top-1/2 left-1/2 w-[100vw] lg:w-[68vw] h-[400px] lg:h-full -translate-y-1/2 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                open ? '-translate-x-[38%] lg:-translate-x-[36%] opacity-100' : '-translate-x-1/2 opacity-45'
              }`}
            >
              <Image src={`/services/${key}.webp`} alt="" fill unoptimized className="object-cover" />
            </div>
            <div
              aria-hidden="true"
              className={`absolute inset-0 transition-opacity duration-500 bg-[linear-gradient(to_top,rgb(253_118_26/0.5),transparent_55%)] ${open ? 'opacity-100' : 'opacity-0'}`}
            />
            <div
              aria-hidden="true"
              className={`absolute inset-0 transition-opacity duration-500 bg-[linear-gradient(to_right,rgb(11_12_14/0.9),rgb(11_12_14/0.72)_65%,rgb(11_12_14/0.2))] lg:bg-[linear-gradient(to_right,rgb(11_12_14/0.92),rgb(11_12_14/0.6)_45%,transparent_80%)] ${open ? 'opacity-100' : 'opacity-0'}`}
            />

            <h3 className="absolute inset-0 m-0">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={descId}
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="w-full h-full px-6 lg:px-4 flex flex-row lg:flex-col items-center lg:justify-center gap-4 text-left lg:text-center text-white focus-visible:outline-offset-[-4px]"
              >
                <span className={`contents lg:flex lg:flex-col lg:items-center lg:gap-4 transition-opacity duration-200 ${open ? '[&>*]:opacity-0' : '[&>*]:opacity-100'}`}>
                  <IconCmp size={28} aria-hidden="true" className="shrink-0 text-[#fd761a] transition-opacity duration-200" />
                  <span className="text-lg font-semibold tracking-[-0.01em] transition-opacity duration-200">{title}</span>
                </span>
              </button>
            </h3>

            {/* Fixed width, so the text does not rewrap while the panel opens */}
            <div
              id={descId}
              className={`absolute inset-y-0 left-0 w-[100vw] sm:w-[560px] lg:w-[min(46vw,560px)] px-6 lg:px-12 flex flex-col justify-center gap-4 pointer-events-none transition-[opacity,visibility] ${
                open ? 'opacity-100 visible duration-500 delay-150' : 'opacity-0 invisible duration-150'
              }`}
            >
              <IconCmp size={32} aria-hidden="true" className="text-[#fd761a]" />
              <p aria-hidden="true" className="text-white text-3xl lg:text-5xl font-bold leading-[1.1] tracking-[-0.03em]">{title}</p>
              <p className="text-white/85 text-base lg:text-lg leading-relaxed">{desc}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
