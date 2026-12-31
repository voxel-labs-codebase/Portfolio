import 'server-only';
import { prisma } from '@/lib/prisma';
import { withMediaUrls } from '@/lib/media';
import type { Project } from '@/components/projects';
import { projectSlug } from '@/components/projects';

const SELECT = {
  id: true,
  title: true,
  category: true,
  description: true,
  metric: true,
  nodes: true,
  status: true,
  images: true,
  videoUrl: true,
  githubUrl: true,
  isFeatured: true,
  updatedAt: true,
} as const;

type Row = Project & { updatedAt: Date; isFeatured: boolean };

/** Server-side project reads for public pages. A DB failure renders an empty list instead of a 500. */
async function load(where?: { isFeatured: boolean }): Promise<Row[]> {
  try {
    // Featured (strongest) work first, then newest.
    const rows = await prisma.project.findMany({
      where,
      select: SELECT,
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    });
    return rows.map((r) => withMediaUrls(r)) as Row[];
  } catch (err) {
    console.error('Failed to load projects:', err);
    return [];
  }
}

export const getProjects = () => load();
export const getFeaturedProjects = () => load({ isFeatured: true });

export async function getProjectBySlug(slug: string): Promise<Row | null> {
  const all = await load();
  return all.find((p) => projectSlug(p.title) === slug) ?? null;
}
