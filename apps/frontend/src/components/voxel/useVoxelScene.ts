'use client';

import { useEffect, type RefObject } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { setVoxelScene, voxelStore, type VoxelKeyframe } from './store';

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

/** Declare the voxel scene for the current page. Call once per page. */
export function useVoxelScene(keyframes: VoxelKeyframe[]) {
  useEffect(() => {
    setVoxelScene(keyframes);
    // Keyframes are static per page; serialize to avoid re-running on new array identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(keyframes)]);
}

/**
 * Bind a section's scroll progress to a slice of the scene timeline.
 * Segments are summed in order, so `index` must follow page order and `span`
 * is how many keyframes the section advances the scene by.
 */
export function useVoxelSegment(
  ref: RefObject<HTMLElement | null>,
  index: number,
  span: number,
  offset: ScrollOffset = ['start end', 'end end'],
) {
  const { scrollYProgress } = useScroll({ target: ref, offset });

  useEffect(() => {
    voxelStore.spans[index] = span;
    voxelStore.segments[index] = scrollYProgress.get();
    return () => {
      voxelStore.spans[index] = 0;
      voxelStore.segments[index] = 0;
    };
  }, [index, span, scrollYProgress]);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    voxelStore.segments[index] = v;
  });

  return scrollYProgress;
}
