export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { sendContactNotification } from '@/lib/mailer';
import { clientIp, hit, tooMany } from '@/lib/rate-limit';

// GET /api/contacts — Admin: list all contact messages
export async function GET(request: NextRequest) {
  const { error } = await requireAuth(request);
  if (error) return error;

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(messages);
}

const LIMITS = { affiliation: 200, operatorName: 120, email: 254, systemOfInterest: 120, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/contacts — Public: submit a contact form
export async function POST(request: NextRequest) {
  try {
    const wait = await hit('contact', clientIp(request), 5, 60 * 60);
    if (wait) return tooMany(wait, 'Too many messages from this connection. Please email us directly or try again later.');

    const data = await request.json();

    // Honeypot: real visitors never fill the hidden "website" field; pretend success for bots
    if (data.website) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const fields = {
      affiliation: String(data.affiliation ?? '').trim(),
      operatorName: String(data.operatorName ?? '').trim(),
      email: String(data.email ?? '').trim(),
      systemOfInterest: String(data.systemOfInterest || 'General').trim(),
      message: String(data.message ?? '').trim(),
    };

    if (!fields.affiliation || !fields.operatorName || !fields.email || !fields.message) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
    }
    if (!EMAIL_RE.test(fields.email)) {
      return NextResponse.json({ message: 'Please enter a valid email address' }, { status: 400 });
    }
    for (const [key, max] of Object.entries(LIMITS)) {
      if (fields[key as keyof typeof fields].length > max) {
        return NextResponse.json({ message: `${key} is too long` }, { status: 400 });
      }
    }

    const message = await prisma.contactMessage.create({ data: fields });

    // The message is already saved; a mail failure is logged but does not fail the request
    await sendContactNotification(fields);

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
