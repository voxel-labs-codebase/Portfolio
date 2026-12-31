export const dynamic = "force-dynamic";
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withMediaUrls } from '@/lib/media';

// GET /api/projects/featured — Public: list featured projects for homepage
export async function GET() {
  const projects = await prisma.project.findMany({
    where: { isFeatured: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(projects.map(withMediaUrls));
}
