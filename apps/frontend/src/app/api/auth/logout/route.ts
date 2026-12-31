import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashToken, getRefreshTokenFromRequest, clearRefreshCookie } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const rawToken = getRefreshTokenFromRequest(request);
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  const response = NextResponse.json({ success: true });
  return clearRefreshCookie(response);
}
