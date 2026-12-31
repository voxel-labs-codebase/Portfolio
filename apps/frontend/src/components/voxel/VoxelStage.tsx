'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { voxelStore } from './store';
import { subscribeTheme } from '../theme/theme';

const VoxelField = dynamic(() => import('./VoxelField'), { ssr: false });

/** Reading pages that show a plain background, without the 3D scene. */
const PLAIN_PATHS = ['/privacy', '/terms'];

/** Pages where the scene scrolls away with the first screen instead of staying behind the whole page. */
const SCROLL_PATHS = ['/'];

/**
 * Device tiers:
 * - 'off':  very weak devices or Data Saver; skip the 3D bundle entirely (plain background only)
 * - 'lite': phones and tablets; fewer voxels, cheaper material, 30 fps, no antialiasing
 * - 'full': desktops and laptops
 */
type Tier = 'off' | 'lite' | 'full';

function deviceTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  if (nav.connection?.saveData || memory <= 2 || cores <= 2) return 'off';
  const touchOnly = window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(any-pointer: fine)').matches;
  if (touchOnly || window.innerWidth < 768 || memory <= 4 || cores <= 4) return 'lite';
  return 'full';
}

/** Runs `fn` once the browser is idle, so the 3D scene never competes with first paint. */
function whenIdle(fn: () => void) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(fn, { timeout: 2500 });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(fn, 1200);
  return () => window.clearTimeout(id);
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Full-viewport voxel canvas behind the public pages, except PLAIN_PATHS. It stays fixed
 * while the page scrolls, except on SCROLL_PATHS, and stops rendering while out of view.
 * Pages describe what it shows via useVoxelScene / useVoxelSegment.
 */
export default function VoxelStage() {
  const pathname = usePathname();
  const plain = PLAIN_PATHS.includes(pathname);
  const scrolls = SCROLL_PATHS.includes(pathname);
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [env, setEnv] = useState<{ ok: boolean; reduced: boolean; wide: boolean; lite: boolean; count: number } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wideQ = window.matchMedia('(min-width: 1024px)');
    const tier = deviceTier();
    const update = () =>
      setEnv({
        ok: tier !== 'off' && hasWebGL(),
        reduced: motion.matches,
        wide: wideQ.matches,
        lite: tier === 'lite',
        count: tier === 'lite' ? (window.innerWidth < 768 ? 450 : 900) : 2200,
      });
    update();
    const cancelIdle = whenIdle(() => setReady(true));
    const unsubTheme = subscribeTheme((t) => { voxelStore.theme = t; });
    motion.addEventListener('change', update);
    wideQ.addEventListener('change', update);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      voxelStore.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      // Measured from the stage, which moves with the page on SCROLL_PATHS.
      const top = stage.current?.getBoundingClientRect().top ?? 0;
      voxelStore.pointer.y = -((e.clientY - top) / window.innerHeight) * 2 + 1;
      voxelStore.pointer.active = true;
    };
    const onLeave = () => { voxelStore.pointer.active = false; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelIdle();
      unsubTheme();
      motion.removeEventListener('change', update);
      wideQ.removeEventListener('change', update);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // The margin restarts rendering just before the scene scrolls back into view.
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '200px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={stage}
      aria-hidden="true"
      className={`${scrolls ? 'absolute inset-x-0 top-0 h-screen' : 'fixed inset-0'} z-canvas pointer-events-none`}
    >
      {!plain && ready && env?.ok && (
        <div className="absolute inset-0 animate-fade-in">
          <VoxelField count={env.count} reduced={env.reduced} wide={env.wide} lite={env.lite} paused={!visible} />
        </div>
      )}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(var(--ink)/0.75))]" />
    </div>
  );
}
