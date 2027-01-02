import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

// PATCH /api/contacts/[id]/status — Auth: update message status
export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAuth(request);
  if (error) return error;

  const msg = await prisma.contactMessage.findUnique({ where: { id: params.id } });
  if (!msg) return NextResponse.json({ message: 'Message not found' }, { status: 404 });

  const { status } = await request.json();
  if (!['UNREAD', 'READ', 'REPLIED'].includes(status)) {
    return NextResponse.json({ message: 'Invalid status' }, { status: 400 });
  }

  const updated = await prisma.contactMessage.update({
    where: { id: params.id },
    data: { status },
  });
  return NextResponse.json(updated);
}
