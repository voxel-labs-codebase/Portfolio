import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';

// PATCH /api/projects/[id]/featured — Toggle featured flag
export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAuth(request);
  if (error) return error;

  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) return NextResponse.json({ message: 'Project not found' }, { status: 404 });

  const updated = await prisma.project.update({
    where: { id: params.id },
    data: { isFeatured: !project.isFeatured },
  });
  revalidatePath('/', 'layout');
  return NextResponse.json(updated);
}
