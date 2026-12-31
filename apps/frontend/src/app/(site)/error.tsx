'use client';

import { useEffect } from 'react';
import Link from 'next/link';

/** Shown when a page throws while rendering. The navbar and footer stay in place. */
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="w-full flex items-center justify-center px-6 md:px-10 py-24 md:py-32">
      <div className="w-full max-w-[640px] flex flex-col items-start gap-6">
        <p className="font-mono text-accentFg text-sm tracking-[0.12em]">ERROR</p>
        <h1 className="h-page">Something went wrong</h1>
        <p className="lead">
          This page could not load. Try again, and if it keeps happening, let us know.
          {error.digest && <span className="block text-sm font-mono mt-2">Reference: {error.digest}</span>}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
          <Link href="/" className="btn btn-secondary">Go to the home page</Link>
        </div>
      </div>
    </div>
  );
}
