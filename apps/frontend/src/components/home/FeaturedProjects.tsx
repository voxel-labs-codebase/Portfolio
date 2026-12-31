'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ImageSquare } from '@phosphor-icons/react';
import ProjectCard from '../ProjectCard';
import type { Project } from '../projects';

/** Featured projects are loaded on the server and passed in, so they are in the HTML for crawlers. */
export default function FeaturedProjects({ projects: featuredProjects }: { projects: Project[] }) {
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  return (
    <section className="relative w-full flex flex-col items-center py-24 md:py-32 px-6 md:px-10 border-b border-line/10">
      <div className="container-site flex flex-col gap-12">
        <div className="flex flex-row items-end justify-between gap-6">
          <div className="flex flex-col gap-4 animate-fade-in-up">
            <h2 className="h-section">Featured projects</h2>
            <p className="lead">Systems we have designed, built and tested. Each one links to the full case study.</p>
          </div>
          <Link href="/projects" className="btn btn-secondary btn-sm hidden sm:inline-flex flex-shrink-0">
            View all projects
            <ArrowRight size={14} weight="bold" className="btn-arrow" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredProjects.length === 0 ? (
            <div className="md:col-span-3 card flex flex-col items-center gap-4 py-20 px-6 text-center border-dashed">
              <div className="icon-tile">
                <ImageSquare size={22} aria-hidden="true" />
              </div>
              <p className="text-fg font-semibold">Case studies are being updated</p>
              <Link href="/projects" className="text-accentFg text-sm font-medium hover:underline underline-offset-4">Browse all projects</Link>
            </div>
          ) : (
            featuredProjects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                playing={playingVideoId === project.id}
                onPlay={() => setPlayingVideoId(project.id)}
                className={`animate-fade-in-delay-${Math.min(i + 1, 4)}`}
              />
            ))
          )}
        </div>

        <Link href="/projects" className="btn btn-secondary sm:hidden self-start">
          View all projects
          <ArrowRight size={14} weight="bold" className="btn-arrow" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
