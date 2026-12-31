'use client';

import type { VoxelKeyframe } from './store';
import { useVoxelScene } from './useVoxelScene';

/** Declares the page's voxel keyframes from a Server Component. */
export default function VoxelScene({ keyframes }: { keyframes: VoxelKeyframe[] }) {
  useVoxelScene(keyframes);
  return null;
}
