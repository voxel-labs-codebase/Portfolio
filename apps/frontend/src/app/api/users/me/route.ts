import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { hashPassword } from '@/lib/password';

// PATCH /api/users/me — Auth: update own profile
export async function PATCH(request: NextRequest) {
  const { user, error } = await requireAuth(request);
  if (error) return error;

  const data = await request.json();
  const updateData: any = {};
  if (data.name) updateData.name = data.name;
  if (data.password) updateData.passwordHash = await hashPassword(data.password);

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ success: true });
  }

  await prisma.user.update({
    where: { id: user!.sub },
    data: updateData,
  });
  return NextResponse.json({ success: true });
}
