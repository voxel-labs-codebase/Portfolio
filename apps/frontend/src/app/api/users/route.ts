export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import bcrypt from 'bcryptjs';

// GET /api/users — Admin only: list all users
export async function GET(request: NextRequest) {
  const { error } = await requireAdmin(request);
  if (error) return error;

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  return NextResponse.json(users);
}

// POST /api/users — Admin only: create a new user
export async function POST(request: NextRequest) {
  const { error } = await requireAdmin(request);
  if (error) return error;

  const data = await request.json();

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return NextResponse.json({ message: 'User with this email already exists' }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(data.password || 'password123', 12);

  const newUser = await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      role: data.role || 'EDITOR',
      passwordHash,
    },
    select: { id: true, email: true, name: true, role: true },
  });
  return NextResponse.json(newUser, { status: 201 });
}
