import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { signAccessToken, hashToken, generateRefreshToken, setRefreshCookie, msFromDuration } from '@/lib/auth';
import { verifyPassword } from '@/lib/password';
import { clientIp, hit, tooMany } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password are required' }, { status: 400 });
    }

    // Brute-force protection: per IP and per account
    const wait = Math.max(
      await hit('login-ip', clientIp(request), 10, 15 * 60),
      await hit('login-email', String(email).toLowerCase(), 5, 15 * 60),
    );
    if (wait) return tooMany(wait, 'Too many sign-in attempts. Please wait a few minutes and try again.');

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // Verify password
    const passwordValid = await verifyPassword(password, user.passwordHash);
    if (!passwordValid) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // Sign access token
    const accessToken = await signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    // Issue refresh token
    const rawToken = generateRefreshToken();
    const tokenHash = hashToken(rawToken);
    const ttl = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
    const expiresAt = new Date(Date.now() + msFromDuration(ttl));

    await prisma.refreshToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const response = NextResponse.json({
      accessToken,
      user: { id: user.id, email: user.email, role: user.role },
    });

    return setRefreshCookie(response, rawToken, expiresAt);
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
