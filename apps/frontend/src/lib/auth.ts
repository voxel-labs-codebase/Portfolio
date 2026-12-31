import { SignJWT, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const REFRESH_COOKIE = 'refresh_token';

/**
 * Parses simple duration strings like "15m", "7d", "1h" into milliseconds.
 */
export function msFromDuration(duration: string): number {
  const match = /^(\d+)\s*(s|m|h|d)$/i.exec(duration.trim());
  if (!match) throw new Error(`Invalid duration: "${duration}"`);
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const unitMs: Record<string, number> = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return value * unitMs[unit];
}

function getSecret(): Uint8Array {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_ACCESS_SECRET must be set in production');
  }
  return new TextEncoder().encode(secret || 'dev-access-secret');
}

/**
 * Sign a short-lived access token using jose (Edge-compatible).
 */
export async function signAccessToken(payload: { sub: string; email: string; role: string }): Promise<string> {
  const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecret());
}

/**
 * Verify and decode a JWT access token.
 */
export async function verifyAccessToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as { sub: string; email: string; role: string };
  } catch {
    return null;
  }
}

/**
 * Hash a refresh token using SHA-256 for safe database storage.
 */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Generate a cryptographically secure random refresh token.
 */
export function generateRefreshToken(): string {
  return crypto.randomBytes(64).toString('hex');
}

/**
 * Set the httpOnly refresh token cookie on a response.
 */
export function setRefreshCookie(response: NextResponse, token: string, expiresAt: Date): NextResponse {
  response.cookies.set(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/api/auth',
  });
  return response;
}

/**
 * Clear the refresh token cookie.
 */
export function clearRefreshCookie(response: NextResponse): NextResponse {
  response.cookies.set(REFRESH_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: new Date(0),
    path: '/api/auth',
  });
  return response;
}

/**
 * Extract the refresh token from the request cookies.
 */
export function getRefreshTokenFromRequest(request: NextRequest): string | undefined {
  return request.cookies.get(REFRESH_COOKIE)?.value;
}

/**
 * Extract and verify the current user from the Authorization header.
 * Returns null if not authenticated.
 */
export async function getCurrentUser(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7);
  return verifyAccessToken(token);
}

/**
 * Helper to require authentication. Returns the user or a 401 response.
 */
export async function requireAuth(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) {
    return { user: null, error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }) };
  }
  return { user, error: null };
}

/**
 * Helper to require ADMIN role.
 */
export async function requireAdmin(request: NextRequest) {
  const { user, error } = await requireAuth(request);
  if (error) return { user: null, error };
  if (user!.role !== 'ADMIN') {
    return { user: null, error: NextResponse.json({ message: 'Forbidden' }, { status: 403 }) };
  }
  return { user, error: null };
}
