import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, GithubLogo } from '@phosphor-icons/react/dist/ssr';
import VoxelScene from '../../../../components/voxel/VoxelScene';
import BookCallButton from '../../../../components/BookCallButton';
import { youtubeId, projectSlug, projectHref } from '../../../../components/projects';
import { getProjectBySlug, getProjects } from '@/lib/projects';
import { getCaseStudy } from '@/content/case-studies';
import { pageMeta } from '@/lib/seo';
import { SITE, SITE_URL } from '@/lib/site';

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: projectSlug(p.title) }));
}

const summary = (text: string) => (text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text);

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const project = await getProjectBySlug(params.slug);
  if (!project) return { title: 'Project not found' };
  // The project's cover, resized for share cards; pageMeta falls back to the site card.
  const cover = project.images?.[0];
  const og = cover?.startsWith('/') ? `/_next/image?${new URLSearchParams({ url: cover, w: '1200', q: '75' })}` : cover;
  return pageMeta({
    title: project.title,
    description: summary(project.description),
    path: `/projects/${params.slug}`,
    image: og,
  });
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-fg text-2xl font-semibold tracking-[-0.02em]">{title}</h2>
      {children}
    </section>
  );
}

export default async function CaseStudyPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const project = await getProjectBySlug(params.slug);
  if (!project) notFound();

  const cs = getCaseStudy(params.slug);
  const all = await getProjects();
  const others = all.filter((p) => p.id !== project.id);
  const related = [
    ...others.filter((p) => p.category === project.category),
    ...others.filter((p) => p.category !== project.category),
  ].slice(0, 3);
  const yId = project.videoUrl ? youtubeId(project.videoUrl) : null;
  const [cover, ...gallery] = project.images ?? [];
  const facts = [
    { label: 'Category', value: project.category },
    { label: 'Client', value: cs.client },
    { label: 'Stage', value: cs.stage ?? project.status },
    { label: 'Timeline', value: cs.timeline },
    { label: 'Key result', value: project.metric },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: summary(project.description),
    url: `${SITE_URL}/projects/${params.slug}`,
    image: cover ? (cover.startsWith('/') ? `${SITE_URL}${cover}` : cover) : undefined,
    creator: { '@type': 'Organization', name: SITE.name, url: SITE_URL },
    ...(project.githubUrl ? { codeRepository: project.githubUrl, sameAs: project.githubUrl } : {}),
    dateModified: project.updatedAt.toISOString(),
  };

  return (
    <div className="relative w-full flex flex-col items-center px-6 md:px-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <VoxelScene keyframes={[{ shape: 'terrain', x: 0, y: -12, scale: 1.2, yaw: -0.2, pitch: 0.6, dim: 0.3 }]} />

      <article className="relative z-10 w-full max-w-[880px] flex flex-col gap-12 pt-12 md:pt-20 pb-24 md:pb-32">
        <Link href="/projects" className="inline-flex items-center gap-2 text-fgMuted text-sm hover:text-fg w-fit">
          <ArrowLeft size={14} weight="bold" aria-hidden="true" />
          All projects
        </Link>

        <header className="flex flex-col gap-6 animate-fade-in-up">
          <span className="tag bg-accent/10 text-accentFg w-fit">{project.category}</span>
          <h1 className="h-page">{project.title}</h1>
          <p className="lead">{project.description}</p>
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm w-fit"
              aria-label={`Source code for ${project.title} on GitHub (opens in a new tab)`}
            >
              <GithubLogo size={16} weight="fill" aria-hidden="true" />
              Source code
              <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
            </a>
          )}
        </header>

        {facts.length > 0 && (
          <dl className="flex flex-wrap gap-px bg-line/10 rounded-xl overflow-hidden border border-line/10 m-0">
            {facts.map((f) => (
              <div key={f.label} className="bg-surface/90 p-5 flex flex-col gap-1 flex-1 basis-[180px]">
                <dt className="text-fgMuted text-xs uppercase tracking-[0.08em]">{f.label}</dt>
                <dd className="text-fg text-sm font-medium m-0">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {yId ? (
          <div className="relative aspect-video rounded-xl overflow-hidden border border-line/10 bg-surface2">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${yId}?modestbranding=1&rel=0`}
              title={`${project.title} demo video`}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        ) : cover ? (
          <Image
            src={cover}
            alt={project.title}
            width={1600}
            height={1000}
            priority
            sizes="(min-width: 920px) 880px, 100vw"
            className="w-full h-auto rounded-xl border border-line/10 bg-surface2"
          />
        ) : null}

        {cs.challenge && (
          <Section title="The challenge">
            <p className="text-fgMuted text-base md:text-lg leading-relaxed">{cs.challenge}</p>
          </Section>
        )}

        {cs.approach && (
          <Section title="What we built">
            <p className="text-fgMuted text-base md:text-lg leading-relaxed">{cs.approach}</p>
          </Section>
        )}

        {cs.architecture && cs.architecture.length > 0 && (
          <Section title="Architecture">
            <ol className="flex flex-col gap-3 list-none m-0 p-0">
              {cs.architecture.map((step, i) => (
                <li key={step} className="card p-4 flex items-start gap-4">
                  <span className="font-mono text-accentFg text-sm tabular-nums pt-0.5">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-fg text-sm leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {cs.stack && cs.stack.length > 0 && (
          <Section title="Stack">
            <ul className="flex flex-row flex-wrap gap-2 list-none m-0 p-0">
              {cs.stack.map((t) => (
                <li key={t} className="tag bg-surface2 text-fg">{t}</li>
              ))}
            </ul>
          </Section>
        )}

        {cs.results && cs.results.length > 0 && (
          <Section title="Results">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {cs.results.map((r) => (
                <div key={r.label} className="card p-6 flex flex-col gap-2">
                  <p className="text-fgMuted text-sm">{r.label}</p>
                  {r.before && <p className="text-fgMuted text-sm line-through decoration-1">{r.before}</p>}
                  <p className="text-fg text-2xl font-semibold tabular-nums tracking-[-0.02em]">{r.after}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {(yId ? project.images ?? [] : gallery).length > 0 && (
          <Section title="Gallery">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(yId ? project.images ?? [] : gallery).map((src, i) => (
                <Image
                  key={src}
                  src={src}
                  alt={`${project.title}, image ${i + 1}`}
                  width={1200}
                  height={750}
                  sizes="(min-width: 640px) 430px, 100vw"
                  className="w-full h-auto rounded-xl border border-line/10 bg-surface2"
                />
              ))}
            </div>
          </Section>
        )}

        {related.length > 0 && (
          <Section title="More projects">
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4 list-none m-0 p-0">
              {related.map((p) => (
                <li key={p.id}>
                  <Link href={projectHref(p)} className="card card-interactive group flex flex-col overflow-hidden h-full">
                    <div className="relative aspect-[16/10] bg-surface2 overflow-hidden border-b border-line/10">
                      {p.images?.[0] && (
                        <Image src={p.images[0]} alt="" fill sizes="(min-width: 640px) 280px, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                      )}
                    </div>
                    <div className="p-4 flex flex-col gap-2 flex-1">
                      <span className="text-fgMuted text-xs">{p.category}</span>
                      <span className="text-fg text-sm font-semibold leading-snug line-clamp-2 group-hover:text-accentFg transition-colors">{p.title}</span>
                      <span className="mt-auto inline-flex items-center gap-1 text-accentFg text-xs font-medium">
                        View project <ArrowRight size={12} weight="bold" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <aside className="card p-8 md:p-10 flex flex-col gap-4 items-start">
          <h2 className="text-fg text-2xl font-semibold tracking-[-0.02em]">Have a similar problem?</h2>
          <p className="text-fgMuted leading-relaxed">
            We can tell you in one call whether it is feasible and what a proof of concept would look like.
          </p>
          <BookCallButton />
        </aside>
      </article>
    </div>
  );
}
