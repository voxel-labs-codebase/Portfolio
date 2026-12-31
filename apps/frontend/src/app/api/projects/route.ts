export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { withMediaUrls } from '@/lib/media';

// GET /api/projects — Public: list all projects
export async function GET() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(projects.map(withMediaUrls));
}

// POST /api/projects — Admin only: create a project
export async function POST(request: NextRequest) {
  const { error } = await requireAuth(request);
  if (error) return error;

  const data = await request.json();
  const project = await prisma.project.create({ data });
  revalidatePath('/', 'layout');
  return NextResponse.json(project, { status: 201 });
}
