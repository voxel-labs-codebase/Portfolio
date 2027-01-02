'use client';

import React from 'react';
import Image from 'next/image';
import { LinkedinLogo } from '@phosphor-icons/react';
import { BACKDROP } from '../voxel/store';
import { useVoxelScene } from '../voxel/useVoxelScene';
import { TEAM, TEAM_CREDENTIAL } from '../../lib/site';

const DELAYS = ['animate-fade-in-delay-1', 'animate-fade-in-delay-2', 'animate-fade-in-delay-3', 'animate-fade-in-delay-4'];

const PURPOSE = [
  {
    title: 'Our mission',
    body: 'Take techniques that work in research and make them dependable on a factory floor: measured on your data, running on hardware you can maintain, and handed over with the training and support to keep it running.',
  },
  {
    title: 'Our vision',
    body: 'Make automation practical for mid-sized operations in Sri Lanka and the region, where off-the-shelf systems are too expensive or too rigid, and a proof of concept should take weeks rather than months.',
  },
];

export default function AboutContent({ children }: { children: React.ReactNode }) {
  useVoxelScene([{ shape: 'robotArm', x: 15, y: 1, scale: 1.1, yaw: -0.3, pitch: 0.25, ...BACKDROP }]);

  return (
    <div className="w-full flex flex-col items-center">

      {/* Hero / Mission & Vision Section */}
      <section className="relative w-full flex flex-col items-center pt-16 md:pt-24 pb-24 px-6 md:px-10 overflow-hidden">
        <div className="relative z-10 container-site flex flex-col gap-14">

          <div className="flex flex-col gap-6 animate-fade-in-up">
            <h1 className="h-page max-w-[800px]">
              Building the intelligent systems of tomorrow
            </h1>
            <p className="lead animate-fade-in-delay-1">
              Senvis Labs is a Colombo-based engineering company working in computer vision, robotics and machine
              learning. We build systems for manufacturers, FMCG producers and warehouses: inspection on the
              production line, robots that move material, and models that run on hardware at the site.
              We are a small founding team of engineers, which means the people you talk to are the people who build it.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-delay-2">
            {PURPOSE.map(({ title, body }) => (
              <div key={title} className="card p-8 md:p-10 flex flex-col gap-5">
                <h2 className="text-accentFg text-3xl md:text-4xl font-semibold tracking-[-0.025em]">{title}</h2>
                <p className="text-fgMuted text-lg md:text-xl leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {children}

      {/* Team Section */}
      <section id="team" className="w-full flex flex-col items-center py-24 md:py-32 px-6 md:px-10">
        <div className="container-site flex flex-col gap-12">
          <h2 className="h-section animate-fade-in-up">The team behind Senvis Labs</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TEAM.map(({ name, image, role, bio, linkedin }, i) => (
              <figure key={name} className={`card overflow-hidden flex flex-col m-0 ${DELAYS[i % 4]}`}>
                <div className="relative aspect-square bg-surface2 overflow-hidden">
                  <Image src={image} alt={name} fill sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" className="object-cover object-top" />
                </div>
                <figcaption className="p-5 flex flex-col gap-2 flex-1">
                  <span className="text-fg text-base font-semibold">{name}</span>
                  <span className="text-accentFg text-sm font-medium">{role}</span>
                  <span className="text-fgMuted text-sm leading-snug">{bio || TEAM_CREDENTIAL}</span>
                  {linkedin && (
                    <a
                      href={linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto pt-2 inline-flex items-center gap-1.5 text-fgMuted text-sm hover:text-fg w-fit"
                      aria-label={`${name} on LinkedIn`}
                    >
                      <LinkedinLogo size={16} weight="fill" aria-hidden="true" />
                      LinkedIn
                    </a>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
