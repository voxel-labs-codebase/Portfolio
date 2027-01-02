export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

const EDITABLE = ['quote', 'name', 'role', 'company', 'linkedinUrl', 'published', 'sortOrder'] as const;

// PATCH /api/testimonials/[id] — Admin: edit, publish or unpublish
export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAuth(request);
  if (error) return error;
  const body = await request.json();
  const data: Record<string, unknown> = {};
  for (const k of EDITABLE) if (k in body) data[k] = body[k];
  try {
    const updated = await prisma.testimonial.update({ where: { id: params.id }, data });
    revalidatePath('/', 'layout');
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ message: 'Testimonial not found' }, { status: 404 });
  }
}

// DELETE /api/testimonials/[id] — Admin
export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAuth(request);
  if (error) return error;
  try {
    await prisma.testimonial.delete({ where: { id: params.id } });
    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ message: 'Testimonial not found' }, { status: 404 });
  }
}
