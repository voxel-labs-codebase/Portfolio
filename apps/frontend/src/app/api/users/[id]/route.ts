import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

// DELETE /api/users/[id] — Admin only: delete a user
export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin(request);
  if (error) return error;

  await prisma.user.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
