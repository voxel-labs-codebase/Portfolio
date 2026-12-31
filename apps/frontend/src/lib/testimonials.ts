import 'server-only';
import { prisma } from '@/lib/prisma';

export type PublicTestimonial = { id: string; quote: string; name: string; role: string; company: string; linkedinUrl: string | null };

/** Published testimonials for the public site. Returns [] if the table is missing or the DB is down. */
export async function getPublishedTestimonials(): Promise<PublicTestimonial[]> {
  try {
    return await prisma.testimonial.findMany({
      where: { published: true },
      select: { id: true, quote: true, name: true, role: true, company: true, linkedinUrl: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
  } catch (err) {
    console.error('Failed to load testimonials:', err);
    return [];
  }
}
