import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import SmoothScroll from '../../components/motion/SmoothScroll';
import VoxelStage from '../../components/voxel/VoxelStage';
import MotionProvider from '../../components/motion/MotionProvider';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2.5 focus:text-onAccent focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <VoxelStage />
      <div className="site-grain" aria-hidden="true" />
      <Navbar />
      <MotionProvider>
        <main id="main" tabIndex={-1} className="relative z-content w-full flex-1 flex flex-col focus:outline-none">
          {children}
        </main>
      </MotionProvider>
      <Footer />
    </div>
  );
}
