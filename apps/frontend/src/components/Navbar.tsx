'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight } from '@phosphor-icons/react';
import ThemeToggle from './theme/ThemeToggle';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <nav className={`w-full sticky top-0 z-nav transition-all duration-300 ${scrolled || mobileOpen ? 'bg-ink/80 backdrop-blur-xl border-b border-line/10' : 'bg-transparent border-b border-transparent'}`}>
      <div className="max-w-[1280px] mx-auto h-[72px] flex flex-row items-center justify-between px-6 md:px-10">

        {/* Logo */}
        <Link href="/" className="flex flex-row items-center gap-3 no-underline group">
          <img src="/logo-mark.svg" alt="" className="w-6 h-6 object-contain" />
          <span className="text-fg text-lg font-semibold tracking-[-0.02em] whitespace-nowrap">
            Senvis Labs
          </span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex flex-row items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`relative px-3.5 py-2 rounded-md text-sm font-medium no-underline transition-colors duration-200
                  ${active ? 'text-fg' : 'text-fgMuted hover:text-fg'}`}
              >
                {label}
                {active && (
                  <span className="absolute bottom-0 left-3.5 right-3.5 h-0.5 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Theme toggle + CTA */}
        <div className="hidden md:flex items-center gap-2">
          <ThemeToggle />
          <Link href="/contact" className="btn btn-primary btn-sm">
            Get in touch
            <ArrowRight size={14} weight="bold" className="btn-arrow" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile: theme toggle + hamburger */}
        <div className="md:hidden flex items-center gap-1">
          <ThemeToggle />
          <button
            className="h-11 w-11 flex flex-col items-center justify-center gap-[5px] rounded-md hover:bg-line/[0.06] transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            type="button"
          >
            <span className={`block w-5 h-0.5 bg-fg transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
            <span className={`block w-5 h-0.5 bg-fg transition-all duration-300 ${mobileOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-5 h-0.5 bg-fg transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <div className={`md:hidden absolute top-full left-0 w-full bg-ink/95 backdrop-blur-xl border-b border-line/10 overflow-hidden transition-all duration-300 ${mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'}`}>
        <div className="flex flex-col px-6 py-4">
          {NAV_LINKS.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`py-3 text-base transition-colors no-underline
                  ${active ? 'text-fg font-semibold' : 'text-fgMuted hover:text-fg'}`}
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            );
          })}
          <Link href="/contact" className="btn btn-primary mt-4" onClick={() => setMobileOpen(false)}>
            Get in touch
            <ArrowRight size={14} weight="bold" className="btn-arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </nav>
  );
}
