export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

// GET /api/contacts/[id] — Auth: get single message
export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAuth(request);
  if (error) return error;

  const msg = await prisma.contactMessage.findUnique({ where: { id: params.id } });
  if (!msg) return NextResponse.json({ message: 'Message not found' }, { status: 404 });
  return NextResponse.json(msg);
}
