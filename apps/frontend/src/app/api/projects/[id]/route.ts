export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import { withMediaUrls } from '@/lib/media';

// GET /api/projects/[id] — Public: get single project
export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) return NextResponse.json({ message: 'Project not found' }, { status: 404 });
  return NextResponse.json(withMediaUrls(project));
}

// PATCH /api/projects/[id] — Auth: update project
export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAuth(request);
  if (error) return error;

  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) return NextResponse.json({ message: 'Project not found' }, { status: 404 });

  const data = await request.json();
  const updated = await prisma.project.update({ where: { id: params.id }, data });
  revalidatePath('/', 'layout');
  return NextResponse.json(updated);
}

// DELETE /api/projects/[id] — Auth: delete project
export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAuth(request);
  if (error) return error;

  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) return NextResponse.json({ message: 'Project not found' }, { status: 404 });

  await prisma.project.delete({ where: { id: params.id } });
  revalidatePath('/', 'layout');
  return NextResponse.json({ success: true });
}
