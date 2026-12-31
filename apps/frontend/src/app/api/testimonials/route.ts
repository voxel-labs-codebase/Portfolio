export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { sendTestimonialNotification } from '@/lib/mailer';
import { clientIp, hit, tooMany } from '@/lib/rate-limit';

// GET /api/testimonials — Admin: all testimonials, newest first
export async function GET(request: NextRequest) {
  const { error } = await requireAuth(request);
  if (error) return error;
  const items = await prisma.testimonial.findMany({ orderBy: [{ published: 'asc' }, { createdAt: 'desc' }] });
  return NextResponse.json(items);
}

const LIMITS = { quote: 600, name: 120, role: 120, company: 160, email: 254, linkedinUrl: 300 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINKEDIN_RE = /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/.+/i;

// POST /api/testimonials — Public: submit a testimonial. Always stored unpublished for review.
export async function POST(request: NextRequest) {
  try {
    const wait = await hit('testimonial', clientIp(request), 3, 60 * 60);
    if (wait) return tooMany(wait, 'Too many submissions from this connection. Please try again later.');

    const data = await request.json();
    if (data.website) return NextResponse.json({ ok: true }, { status: 201 }); // honeypot

    const f = {
      quote: String(data.quote ?? '').trim(),
      name: String(data.name ?? '').trim(),
      role: String(data.role ?? '').trim(),
      company: String(data.company ?? '').trim(),
      email: String(data.email ?? '').trim(),
      linkedinUrl: String(data.linkedinUrl ?? '').trim(),
    };
    if (!f.quote || !f.name || !f.role || !f.company || !f.email) {
      return NextResponse.json({ message: 'Please fill in all required fields.' }, { status: 400 });
    }
    if (data.consent !== true) {
      return NextResponse.json({ message: 'Please confirm we may publish your testimonial.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(f.email)) return NextResponse.json({ message: 'Please enter a valid email address.' }, { status: 400 });
    if (f.linkedinUrl && !LINKEDIN_RE.test(f.linkedinUrl)) {
      return NextResponse.json({ message: 'LinkedIn link should start with https://www.linkedin.com/' }, { status: 400 });
    }
    for (const [k, max] of Object.entries(LIMITS)) {
      if (f[k as keyof typeof f].length > max) return NextResponse.json({ message: `${k} is too long.` }, { status: 400 });
    }

    await prisma.testimonial.create({
      data: { ...f, linkedinUrl: f.linkedinUrl || null, consent: true, published: false },
    });
    await sendTestimonialNotification(f);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error('Testimonial submit error:', err);
    return NextResponse.json({ message: 'Could not save your testimonial. Please try again.' }, { status: 500 });
  }
}
