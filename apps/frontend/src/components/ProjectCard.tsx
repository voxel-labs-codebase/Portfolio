'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, GithubLogo, ImageSquare, Play } from '@phosphor-icons/react';
import { projectHref, youtubeId, type Project } from './projects';

type Props = {
  project: Project;
  playing: boolean;
  onPlay: () => void;
  className?: string;
};

/**
 * Shared project card for the home page and the projects listing.
 *
 * One primary action: the whole card opens the project page on this site (the title
 * link is stretched over the card). Leaving the site is a secondary, explicit action:
 * the GitHub button, marked as external, sits above the stretched link.
 */
export default function ProjectCard({ project, playing, onPlay, className = '' }: Props) {
  const yId = playing && project.videoUrl ? youtubeId(project.videoUrl) : null;
  const cover = project.images?.[0];
  const href = projectHref(project);

  return (
    <article
      className={`card card-interactive relative overflow-hidden flex flex-col group has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-accent ${className}`}
    >
      <div className="relative aspect-[16/10] bg-surface2 border-b border-line/10 overflow-hidden">
        {yId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${yId}?autoplay=1&modestbranding=1&rel=0`}
            title={`${project.title} demo`}
            className="absolute inset-0 z-10 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : cover ? (
          <Image
            src={cover}
            alt=""
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-fgMuted/50" aria-hidden="true">
            <ImageSquare size={40} weight="light" />
          </span>
        )}

        {project.videoUrl && !yId && (
          <button
            type="button"
            onClick={onPlay}
            className="absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-md bg-black/65 hover:bg-black/80 backdrop-blur-md px-2.5 py-1.5 text-white text-xs font-medium transition-colors"
          >
            <Play size={12} weight="fill" aria-hidden="true" />
            Watch demo
          </button>
        )}
      </div>

      <div className="p-6 flex flex-col gap-3 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {project.category && <span className="tag bg-accent/10 text-accentFg">{project.category}</span>}
          {project.metric && (
            <span className="inline-flex items-center rounded-md bg-surface2 px-2 py-0.5 text-fg text-xs font-medium tabular-nums">
              {project.metric}
            </span>
          )}
        </div>

        <h3 className="text-fg text-lg font-semibold leading-snug tracking-[-0.01em] line-clamp-2">
          {/* Stretched link: its ::after covers the whole card */}
          <Link
            href={href}
            className="after:absolute after:inset-0 after:z-0 after:content-[''] focus-visible:outline-none group-hover:text-accentFg transition-colors"
          >
            {project.title}
          </Link>
        </h3>

        <p className="text-fgMuted text-sm leading-relaxed line-clamp-3">{project.description}</p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-line/10">
          <span className="inline-flex items-center gap-1.5 text-accentFg text-sm font-medium" aria-hidden="true">
            View project
            <ArrowRight size={14} weight="bold" className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-20 inline-flex items-center gap-1.5 rounded-md border border-line/15 px-2.5 py-1.5 text-fgMuted text-xs font-medium hover:text-fg hover:border-line/30 transition-colors"
              aria-label={`Source code for ${project.title} on GitHub (opens in a new tab)`}
            >
              <GithubLogo size={14} weight="fill" aria-hidden="true" />
              Code
              <ArrowUpRight size={11} weight="bold" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
