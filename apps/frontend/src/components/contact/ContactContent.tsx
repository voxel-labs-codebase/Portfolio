'use client';

import React, { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Buildings, CalendarCheck, CheckCircle, Envelope, LinkedinLogo, GithubLogo, MapPin, Phone, type Icon } from '@phosphor-icons/react';
import { BACKDROP } from '../voxel/store';
import { useVoxelScene } from '../voxel/useVoxelScene';
import { SITE } from '../../lib/site';

export const FEASIBILITY_CALL = 'Free 30-minute feasibility call';

const SYSTEMS = [
  FEASIBILITY_CALL,
  'Computer vision',
  'Robotics',
  'Machine learning',
  'IoT & edge AI',
  'Something else',
];

const EMPTY = { affiliation: '', operatorName: '', email: '', systemOfInterest: SYSTEMS[1], message: '', website: '' };

const fieldCls =
  'w-full bg-ink/60 text-fg border border-line/20 rounded-lg px-4 py-3 text-sm placeholder:text-fgMuted focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgb(var(--accent)/0.2)] transition-[border-color,box-shadow]';
const labelCls = 'text-fg text-sm font-medium';

const DETAILS: { label: string; value: string; href?: string; icon: Icon }[] = [
  ...(SITE.bookingUrl
    ? [{ label: 'Book a call', value: FEASIBILITY_CALL, href: SITE.bookingUrl, icon: CalendarCheck }]
    : []),
  { label: 'Email', value: SITE.email, href: `mailto:${SITE.email}`, icon: Envelope },
  { label: 'Phone', value: SITE.phone.display, href: SITE.phone.href, icon: Phone },
  { label: 'Office', value: SITE.address || SITE.city, icon: MapPin },
  ...(SITE.registrationNumber
    ? [{ label: 'Company registration', value: SITE.registrationNumber, icon: Buildings }]
    : []),
  { label: 'LinkedIn', value: 'Voxel Labs Innovations', href: SITE.social.linkedin, icon: LinkedinLogo },
  ...(SITE.social.github ? [{ label: 'GitHub', value: SITE.social.github.replace(/^https?:\/\//, ''), href: SITE.social.github, icon: GithubLogo }] : []),
];

export default function ContactContent({ topic }: { topic?: string }) {
  const [formData, setFormData] = useState(() =>
    topic === 'feasibility-call' ? { ...EMPTY, systemOfInterest: FEASIBILITY_CALL } : EMPTY,
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useVoxelScene([{ shape: 'logoCube', x: 17, y: 3, scale: 1, yaw: -0.7, pitch: 0.5, ...BACKDROP }]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setSubmitted(true);
        setFormData(EMPTY);
      } else {
        const body = await response.json().catch(() => null);
        setError(
          (response.status === 400 || response.status === 429) && body?.message
            ? body.message
            : 'Your message could not be sent. Please try again, or email us directly.',
        );
      }
    } catch {
      setError('Network error. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) =>
    setFormData((d) => ({ ...d, [key]: e.target.value }));

  return (
    <div className="relative w-full flex flex-col items-center px-6 md:px-10">
      <div className="relative z-10 container-site flex flex-col gap-14 pt-16 md:pt-24 pb-24 md:pb-32">

        <header className="flex flex-col gap-6 animate-fade-in-up">
          <h1 className="h-page">Get in touch</h1>
          <p className="lead animate-fade-in-delay-1">
            Tell us what you want to automate or measure. We reply within one working day, and the first
            30-minute feasibility call is free. We are happy to sign an NDA before you share details.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-10 lg:gap-16 items-start animate-fade-in-delay-2">

          {/* Contact details */}
          <section aria-label="Contact details" className="card p-2">
            <ul className="list-none m-0 p-0 divide-y divide-line/10">
              {DETAILS.map(({ label, value, href, icon: IconCmp }) => (
                <li key={label} className="flex flex-row items-center gap-4 p-5">
                  <div className="icon-tile">
                    <IconCmp size={20} aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <p className="text-fgMuted text-sm">{label}</p>
                    {href ? (
                      <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="text-fg text-base font-medium hover:text-accentFg transition-colors break-words">{value}</a>
                    ) : (
                      <p className="text-fg text-base font-medium">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Contact form */}
          <section aria-label="Send us a message" className="card p-6 md:p-8">
            {submitted ? (
              <div role="status" className="py-10 flex flex-col items-center gap-4 text-center animate-fade-in-up">
                <CheckCircle size={48} weight="duotone" className="text-success" aria-hidden="true" />
                <h2 className="text-fg text-xl font-semibold tracking-[-0.01em]">Message sent</h2>
                <p className="text-fgMuted text-sm leading-relaxed max-w-[320px]">
                  Thanks for reaching out. We will reply within one working day.
                </p>
                <button type="button" onClick={() => setSubmitted(false)} className="btn btn-secondary btn-sm mt-2">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {/* Honeypot for bots: hidden from people and assistive tech */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="website">Website</label>
                  <input id="website" type="text" tabIndex={-1} autoComplete="off" value={formData.website} onChange={set('website')} />
                </div>
                <h2 className="text-fg text-xl font-semibold tracking-[-0.01em]">Send us a message</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="operatorName" className={labelCls}>Name</label>
                    <input id="operatorName" type="text" placeholder="Jane Perera" autoComplete="name" className={fieldCls} value={formData.operatorName} onChange={set('operatorName')} required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="affiliation" className={labelCls}>Company</label>
                    <input id="affiliation" type="text" placeholder="Company name" autoComplete="organization" className={fieldCls} value={formData.affiliation} onChange={set('affiliation')} required />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className={labelCls}>Work email</label>
                  <input id="email" type="email" placeholder="you@company.com" autoComplete="email" className={fieldCls} value={formData.email} onChange={set('email')} required />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="systemOfInterest" className={labelCls}>Area of interest</label>
                  <select id="systemOfInterest" className={fieldCls} value={formData.systemOfInterest} onChange={set('systemOfInterest')}>
                    {SYSTEMS.map((s) => <option key={s} className="bg-surface">{s}</option>)}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="message" className={labelCls}>Message</label>
                  <textarea
                    id="message"
                    placeholder="What is the process, what does it cost you today, and what would a good result look like?"
                    maxLength={5000}
                    className={`${fieldCls} min-h-[140px] resize-y`}
                    value={formData.message}
                    onChange={set('message')}
                    required
                  />
                </div>

                {error && (
                  <p role="alert" className="text-danger text-sm">{error}</p>
                )}

                <button type="submit" disabled={submitting} className="btn btn-primary mt-1 sm:self-start">
                  {submitting ? 'Sending…' : 'Send message'}
                  {!submitting && <ArrowRight size={16} weight="bold" className="btn-arrow" aria-hidden="true" />}
                </button>
                <p className="text-fgMuted text-xs leading-relaxed">
                  We will only use these details to respond to your inquiry. Anything you share about your
                  operations is kept confidential. See our{' '}
                  <Link href="/privacy" className="underline underline-offset-2 hover:text-fg">privacy policy</Link>.
                </p>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
