import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { signAccessToken, hashToken, generateRefreshToken, setRefreshCookie, getRefreshTokenFromRequest, msFromDuration } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const rawToken = getRefreshTokenFromRequest(request);
    if (!rawToken) {
      return NextResponse.json({ message: 'Missing refresh token' }, { status: 401 });
    }

    const tokenHash = hashToken(rawToken);
    const existing = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!existing) {
      return NextResponse.json({ message: 'Invalid refresh token' }, { status: 401 });
    }

    // Reuse detection: if already revoked, revoke ALL user sessions
    if (existing.revokedAt) {
      await prisma.refreshToken.updateMany({
        where: { userId: existing.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      return NextResponse.json({ message: 'Refresh token reuse detected — all sessions revoked' }, { status: 401 });
    }

    if (existing.expiresAt < new Date()) {
      return NextResponse.json({ message: 'Refresh token expired' }, { status: 401 });
    }

    if (!existing.user.isActive) {
      return NextResponse.json({ message: 'Account is deactivated' }, { status: 401 });
    }

    // Issue new refresh token
    const newRawToken = generateRefreshToken();
    const newTokenHash = hashToken(newRawToken);
    const ttl = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
    const expiresAt = new Date(Date.now() + msFromDuration(ttl));

    await prisma.refreshToken.create({
      data: { userId: existing.userId, tokenHash: newTokenHash, expiresAt },
    });

    // Revoke old token
    await prisma.refreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date(), replacedBy: newTokenHash },
    });

    const accessToken = await signAccessToken({
      sub: existing.user.id,
      email: existing.user.email,
      role: existing.user.role,
    });

    const response = NextResponse.json({
      accessToken,
      user: { id: existing.user.id, email: existing.user.email, role: existing.user.role },
    });

    return setRefreshCookie(response, newRawToken, expiresAt);
  } catch (error) {
    console.error('Refresh error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
