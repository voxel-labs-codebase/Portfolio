import React from 'react';
import Link from 'next/link';
import { GithubLogo, LinkedinLogo } from '@phosphor-icons/react/dist/ssr';
import { SERVICES } from '../content/services';
import { SITE } from '../lib/site';

const COLUMNS = [
  {
    title: 'Services',
    links: SERVICES.map((s) => ({ name: s.title, href: '/about#services' })),
  },
  {
    title: 'Company',
    links: [
      { name: 'About', href: '/about' },
      { name: 'How we engage', href: '/about#engagement' },
      { name: 'Team', href: '/about#team' },
      { name: 'Projects', href: '/projects' },
      { name: 'Contact', href: '/contact' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative z-content w-full bg-surface/85 backdrop-blur-md border-t border-line/10">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="flex flex-col gap-4 lg:col-span-2 lg:max-w-[340px]">
            <Link href="/" className="flex flex-row items-center gap-3 no-underline w-fit">
              <img src="/logo-mark.svg" alt="" className="w-6 h-6 object-contain" />
              <span className="text-fg text-lg font-semibold tracking-[-0.02em]">Senvis Labs</span>
            </Link>
            <p className="text-fgMuted text-sm leading-relaxed">
              Computer vision, robotics and edge AI for manufacturing, FMCG and warehousing. From proof of concept to supported deployment.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-4">
              <p className="text-fg text-sm font-semibold">{col.title}</p>
              <ul className="flex flex-col gap-3 list-none p-0 m-0">
                {col.links.map((item) => (
                  <li key={item.name}>
                    <Link href={item.href} className="text-fgMuted text-sm hover:text-fg transition-colors no-underline">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row sm:items-center gap-x-8 gap-y-3 text-sm text-fgMuted">
          <a href={`mailto:${SITE.email}`} className="hover:text-fg transition-colors w-fit">{SITE.email}</a>
          <a href={SITE.phone.href} className="hover:text-fg transition-colors w-fit">{SITE.phone.display}</a>
          <a
            href={SITE.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-fg transition-colors w-fit"
          >
            <LinkedinLogo size={16} weight="fill" aria-hidden="true" />
            LinkedIn
          </a>
          {SITE.social.github && (
            <a
              href={SITE.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-fg transition-colors w-fit"
            >
              <GithubLogo size={16} weight="fill" aria-hidden="true" />
              GitHub
            </a>
          )}
        </div>
      </div>

      <div className="w-full border-t border-line/10">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-fgMuted text-sm">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
            {SITE.registrationNumber && <> Reg. no. {SITE.registrationNumber}.</>}
          </p>
          <div className="flex flex-row flex-wrap items-center gap-x-5 gap-y-1 text-sm text-fgMuted">
            <Link href="/privacy" className="hover:text-fg transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-fg transition-colors">Terms</Link>
            <span>{SITE.address || SITE.city}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
