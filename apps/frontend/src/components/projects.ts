export type Project = {
  id: string;
  title: string;
  category: string;
  description: string;
  metric?: string | null;
  nodes?: number | null;
  status?: string | null;
  images?: string[];
  videoUrl?: string | null;
  githubUrl?: string | null;
};

export function youtubeId(url: string) {
  const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
  return match && match[2].length === 11 ? match[2] : null;
}

/** URL slug for a project's case study page, derived from its title. */
export function projectSlug(title: string) {
  return title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const projectHref = (p: Pick<Project, 'title'>) => `/projects/${projectSlug(p.title)}`;
