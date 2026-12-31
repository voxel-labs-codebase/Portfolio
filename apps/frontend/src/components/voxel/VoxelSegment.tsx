'use client';

import { useRef, type ReactNode } from 'react';
import { useScroll } from 'framer-motion';
import { useVoxelSegment } from './useVoxelScene';

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

type Props = {
  index: number;
  span: number;
  offset?: ScrollOffset;
  className?: string;
  id?: string;
  children: ReactNode;
};

/** Section wrapper whose scroll progress advances the voxel scene. */
export default function VoxelSegment({ index, span, offset, className, id, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  useVoxelSegment(ref, index, span, offset);
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}
