import Link from 'next/link';
import BookCallButton from '../BookCallButton';

export default function Hero() {
  return (
    <section className="relative w-full border-b border-line/10 flex flex-col items-center justify-center py-24 md:py-32 px-6 md:px-10 overflow-hidden">
      {/* Mobile: keep copy legible over the voxels */}
      <div aria-hidden="true" className="absolute inset-0 bg-ink/50 lg:hidden pointer-events-none" />
      <div className="relative z-10 container-site flex flex-col lg:flex-row items-center justify-between gap-16">

        {/* Text Column */}
        <div className="flex-1 flex flex-col items-start gap-8 animate-fade-in-up">
          <h1 className="h-display">
            <span className="sm:block">Intelligent systems</span>{' '}
            <span className="text-fgMuted sm:block">for smarter operations</span>
          </h1>
          <p className="lead max-w-[560px] animate-fade-in-delay-1">
            We build computer vision, robotics and edge AI systems for manufacturers, FMCG producers and
            warehouses: automated inspection, mobile robots and models that run on your own hardware.
            Start with a 2 to 4 week proof of concept on your data before you commit to more.
          </p>
          <div className="flex flex-row flex-wrap items-center gap-3 pt-2 animate-fade-in-delay-2">
            <BookCallButton />
            <Link href="/projects" className="btn btn-secondary">
              See our work
            </Link>
          </div>
        </div>

        {/* Visual column: left empty so the voxel scene behind the page shows through */}
        <div aria-hidden="true" className="hidden lg:block flex-1 w-full h-[580px] -my-12" />
      </div>
    </section>
  );
}
