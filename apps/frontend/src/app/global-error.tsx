'use client';

/** Last-resort error screen when the root layout itself fails. Keeps styling inline. */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0b0c0e', color: '#ededef', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ maxWidth: 520, padding: 24 }}>
          <h1 style={{ fontSize: 32, margin: '0 0 12px' }}>Something went wrong</h1>
          <p style={{ color: '#9a9ca3', lineHeight: 1.6, margin: '0 0 24px' }}>The site could not load. Please try again in a moment.</p>
          <button onClick={reset} style={{ background: '#fd761a', color: '#0b0c0e', border: 0, borderRadius: 8, padding: '12px 20px', fontWeight: 600, cursor: 'pointer' }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
