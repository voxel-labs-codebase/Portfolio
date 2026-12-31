import { ImageResponse } from 'next/og';
import { SITE } from '@/lib/site';

export const runtime = 'edge';

const SIZE = { width: 1200, height: 630 };

// GET /og?title=...&kicker=... — 1200x630 share card used for Open Graph and Twitter.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get('title') || 'Intelligent systems for industry').slice(0, 110);
  const kicker = (searchParams.get('kicker') || SITE.tagline).slice(0, 80);

  // Voxel motif: a small isometric-ish grid of squares in the brand orange.
  const cells = Array.from({ length: 36 }, (_, i) => ({ x: i % 6, y: Math.floor(i / 6), on: (i * 7 + 3) % 5 !== 0 }));

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#0b0c0e',
          color: '#ededef',
          padding: 72,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 36, height: 36, background: '#fd761a', borderRadius: 6 }} />
            <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>{SITE.name}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 760 }}>
            <div style={{ fontSize: 26, color: '#fd761a', textTransform: 'uppercase', letterSpacing: 2 }}>{kicker}</div>
            <div style={{ fontSize: title.length > 60 ? 56 : 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
              {title}
            </div>
          </div>
          <div style={{ fontSize: 24, color: '#9a9ca3' }}>{SITE.industries.join('  ·  ')}</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', width: 300, height: 300, alignSelf: 'center', gap: 8 }}>
          {cells.map((c, i) => (
            <div
              key={i}
              style={{
                width: 42,
                height: 42,
                borderRadius: 4,
                background: c.on ? '#fd761a' : '#1a1c21',
                opacity: c.on ? 0.35 + ((c.x + c.y) % 4) * 0.2 : 1,
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...SIZE,
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' },
    },
  );
}
