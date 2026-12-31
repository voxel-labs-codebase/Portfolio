'use client';

import { useMemo, useState } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { BACKDROP } from './voxel/store';
import { useVoxelScene } from './voxel/useVoxelScene';
import ProjectCard from './ProjectCard';
import type { Project } from './projects';

/** Projects listing: data comes from the server, filtering happens here. */
export default function ProjectsGrid({ projects, children }: { projects: Project[]; children: React.ReactNode }) {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  useVoxelScene([{ shape: 'lensEye', x: 15, y: 1, scale: 1.05, yaw: -0.4, pitch: 0.2, ...BACKDROP }]);

  // Filters come from the categories actually in use, so no project is unreachable.
  const filters = useMemo(() => {
    const seen = new Map<string, { label: string; count: number }>();
    for (const p of projects) {
      const label = p.category?.trim();
      if (!label) continue;
      const key = label.toUpperCase();
      const entry = seen.get(key) ?? { label, count: 0 };
      entry.count++;
      seen.set(key, entry);
    }
    const cats = Array.from(seen, ([value, { label, count }]) => ({ value, label, count })).sort((a, b) => b.count - a.count);
    return [{ value: 'ALL', label: 'All', count: projects.length }, ...cats];
  }, [projects]);

  const filtered = activeFilter === 'ALL'
    ? projects
    : projects.filter((p) => p.category?.trim().toUpperCase() === activeFilter);

  return (
    <>
      <header className="w-full flex flex-col gap-6 animate-fade-in-up">
        {children}
      </header>

      {filters.length > 2 && (
        <div role="group" aria-label="Filter projects by category" className="w-full flex flex-row gap-2 overflow-x-auto pb-1 -mb-1 sm:flex-wrap sm:overflow-visible [scrollbar-width:none] animate-fade-in-delay-2">
          {filters.map(({ value, label, count }) => {
            const active = activeFilter === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilter(value)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium border transition-colors duration-200 active:scale-[0.97] ${
                  active
                    ? 'bg-fg text-ink border-fg'
                    : 'bg-surface/70 backdrop-blur-sm text-fgMuted border-line/15 hover:text-fg hover:border-line/30'
                }`}
              >
                {label}
                <span className={`ml-2 tabular-nums text-xs ${active ? 'text-ink/60' : 'text-fgMuted/70'}`}>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 lg:col-span-3 card flex flex-col items-center gap-3 py-20 px-6 text-center">
            <div className="icon-tile">
              <MagnifyingGlass size={22} aria-hidden="true" />
            </div>
            <p className="text-fg font-semibold">
              {projects.length === 0 ? 'Projects are being updated' : 'No projects in this category'}
            </p>
            {projects.length > 0 && (
              <button type="button" onClick={() => setActiveFilter('ALL')} className="text-accentFg text-sm font-medium hover:underline underline-offset-4">
                Show all projects
              </button>
            )}
          </div>
        ) : filtered.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            playing={playingVideoId === project.id}
            onPlay={() => setPlayingVideoId(project.id)}
            className={`animate-fade-in-delay-${Math.min(index + 1, 4)}`}
          />
        ))}
      </div>
    </>
  );
}
