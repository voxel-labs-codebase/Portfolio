'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle } from '@phosphor-icons/react';
import { useVoxelScene } from '../voxel/useVoxelScene';

const EMPTY = { name: '', role: '', company: '', email: '', linkedinUrl: '', quote: '', website: '', consent: false };
const MAX_QUOTE = 600;

const fieldCls =
  'w-full bg-ink/60 text-fg border border-line/20 rounded-lg px-4 py-3 text-sm placeholder:text-fgMuted focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgb(var(--accent)/0.2)] transition-[border-color,box-shadow]';
const labelCls = 'text-fg text-sm font-medium';

export default function TestimonialForm() {
  const [f, setF] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useVoxelScene([{ shape: 'cloud', x: 6, y: 0, scale: 1.1, yaw: -0.4, pitch: 0.3, dim: 0.3 }]);

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setF((d) => ({ ...d, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      });
      if (res.ok) {
        setDone(true);
        setF(EMPTY);
      } else {
        const body = await res.json().catch(() => null);
        setError(body?.message || 'Could not send your testimonial. Please try again.');
      }
    } catch {
      setError('Network error. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div role="status" className="card p-10 flex flex-col items-center gap-4 text-center animate-fade-in-up">
        <CheckCircle size={48} weight="duotone" className="text-success" aria-hidden="true" />
        <h2 className="text-fg text-xl font-semibold">Thank you</h2>
        <p className="text-fgMuted text-sm leading-relaxed max-w-[380px]">
          We have received your testimonial. We will review it and let you know before it appears on the site.
        </p>
        <Link href="/" className="btn btn-secondary btn-sm mt-2">Back to the site</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-6 md:p-8 flex flex-col gap-5">
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="t-website">Website</label>
        <input id="t-website" type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="t-quote" className={labelCls}>Your testimonial</label>
        <textarea
          id="t-quote"
          required
          maxLength={MAX_QUOTE}
          className={`${fieldCls} min-h-[150px] resize-y`}
          placeholder="What did we work on together, and what changed as a result?"
          value={f.quote}
          onChange={set('quote')}
        />
        <p className="text-fgMuted text-xs flex justify-between gap-4">
          <span>Two or three sentences work best. A concrete result helps most.</span>
          <span className="tabular-nums shrink-0">{f.quote.length}/{MAX_QUOTE}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="t-name" className={labelCls}>Full name</label>
          <input id="t-name" required autoComplete="name" className={fieldCls} value={f.name} onChange={set('name')} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="t-role" className={labelCls}>Role</label>
          <input id="t-role" required autoComplete="organization-title" placeholder="e.g. Operations Manager" className={fieldCls} value={f.role} onChange={set('role')} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="t-company" className={labelCls}>Company or organization</label>
          <input id="t-company" required autoComplete="organization" className={fieldCls} value={f.company} onChange={set('company')} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="t-email" className={labelCls}>Work email</label>
          <input id="t-email" type="email" required autoComplete="email" className={fieldCls} value={f.email} onChange={set('email')} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="t-linkedin" className={labelCls}>
          LinkedIn profile <span className="text-fgMuted font-normal">(optional)</span>
        </label>
        <input id="t-linkedin" type="url" placeholder="https://www.linkedin.com/in/..." className={fieldCls} value={f.linkedinUrl} onChange={set('linkedinUrl')} />
      </div>

      <label className="flex items-start gap-3 text-sm text-fgMuted leading-relaxed cursor-pointer">
        <input
          type="checkbox"
          required
          checked={f.consent}
          onChange={(e) => setF((d) => ({ ...d, consent: e.target.checked }))}
          className="mt-1 h-4 w-4 accent-[rgb(var(--accent))] shrink-0"
        />
        <span>
          I agree that Senvis Labs may publish this testimonial on its website with my name, role and company.
          My email stays private and is only used to confirm the submission.
        </span>
      </label>

      {error && <p role="alert" className="text-danger text-sm">{error}</p>}

      <button type="submit" disabled={submitting} className="btn btn-primary sm:self-start">
        {submitting ? 'Sending…' : 'Submit testimonial'}
        {!submitting && <ArrowRight size={16} weight="bold" className="btn-arrow" aria-hidden="true" />}
      </button>
    </form>
  );
}
