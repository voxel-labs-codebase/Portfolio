import type { ShapeName } from './shapes';

/**
 * One pose of the voxel world. Pages describe their scene as an ordered list of
 * keyframes; scroll progress scrubs between neighbours.
 */
export type VoxelKeyframe = {
  shape: ShapeName;
  /** World-space offset of the whole voxel group (camera sees roughly ±33 x ±19). */
  x?: number;
  y?: number;
  scale?: number;
  /** Base rotation in radians. */
  yaw?: number;
  pitch?: number;
  /** 0..1, how visible the field is (used to push it back behind dense content). */
  dim?: number;
  /** Quiet backdrop: fades in already built, and the pointer does not push or light up voxels. */
  calm?: boolean;
  /** How far voxels stray from the shape's grid, in voxels. */
  scatter?: number;
  /** Height of each voxel's own slow up and down movement, in voxels. */
  drift?: number;
};

/** Shared by content pages where the voxels must stay behind the reading. */
export const BACKDROP = { dim: 0.16, calm: true } as const;

/**
 * Mutable store shared between DOM scroll hooks and the R3F frame loop.
 * Deliberately not React state: it changes every frame and must not re-render.
 */
export const voxelStore = {
  keyframes: [{ shape: 'cloud' }] as VoxelKeyframe[],
  /** Bumped whenever keyframes change so the field can rebuild targets. */
  version: 0,
  /** Scroll progress (0..1) of each segment, and how many keyframes it spans. */
  segments: [] as number[],
  spans: [] as number[],
  pointer: { x: 0, y: 0, active: false },
  theme: 'dark' as 'light' | 'dark',
};

export function setVoxelScene(keyframes: VoxelKeyframe[]) {
  // Segments are owned by the sections that register them (see useVoxelSegment),
  // which mount before the page effect runs, so they are not reset here.
  voxelStore.keyframes = keyframes;
  voxelStore.version++;
}

/** Scene position in keyframe units, e.g. 2.4 = 40% of the way from keyframe 2 to 3. */
export function sceneTime() {
  let t = 0;
  for (let i = 0; i < voxelStore.segments.length; i++) {
    t += (voxelStore.segments[i] ?? 0) * (voxelStore.spans[i] ?? 0);
  }
  return Math.min(t, voxelStore.keyframes.length - 1);
}
