/**
 * Voxel shape library. Every shape is a set of grid-snapped points (1 unit = 1 voxel),
 * resampled to a fixed instance count so any two shapes can be morphed index-by-index.
 */

export type ShapeName =
  | 'cloud'
  | 'logoCube'
  | 'robotArm'
  | 'neuralLayers'
  | 'lensEye'
  | 'chipGrid'
  | 'capabilities'
  | 'terrain'
  | 'modules';

export type VoxelShape = {
  /** xyz per instance */
  positions: Float32Array;
  /** 0 = hidden (spare instance), 1 = visible */
  scales: Float32Array;
  /** 0..1 accent tint per instance */
  accents: Float32Array;
  /** 0..1 build order: low values settle first when morphing into this shape */
  order: Float32Array;
};

type Point = [number, number, number, number]; // x, y, z, accent

/** Deterministic hash in [0, 1). */
export function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

class Grid {
  private map = new Map<string, Point>();

  add(x: number, y: number, z: number, accent = 0) {
    const p: Point = [Math.round(x), Math.round(y), Math.round(z), accent];
    const key = `${p[0]},${p[1]},${p[2]}`;
    const prev = this.map.get(key);
    if (!prev || accent > prev[3]) this.map.set(key, p);
  }

  /** Thick line segment from a to b. */
  segment(a: number[], b: number[], radius: number, accent = 0) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(len * 2));
    const r = Math.ceil(radius);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = a[0] + (b[0] - a[0]) * t;
      const cy = a[1] + (b[1] - a[1]) * t;
      const cz = a[2] + (b[2] - a[2]) * t;
      for (let dx = -r; dx <= r; dx++)
        for (let dy = -r; dy <= r; dy++)
          for (let dz = -r; dz <= r; dz++) {
            if (dx * dx + dy * dy + dz * dz <= radius * radius) this.add(cx + dx, cy + dy, cz + dz, accent);
          }
    }
  }

  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, accent = 0, shellOnly = false) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) {
          const edge = x === x0 || x === x1 || y === y0 || y === y1 || z === z0 || z === z1;
          if (!shellOnly || edge) this.add(x, y, z, accent);
        }
  }

  points() {
    return Array.from(this.map.values());
  }
}

/* ─── Shapes ───────────────────────────────────────────────────────────── */

/** Brand mark: hollow cube with one corner block removed, glowing core inside. */
function logoCube(): Point[] {
  const g = new Grid();
  const h = 6;
  for (let x = -h; x < h; x++)
    for (let y = -h; y < h; y++)
      for (let z = -h; z < h; z++) {
        const shell = x === -h || x === h - 1 || y === -h || y === h - 1 || z === -h || z === h - 1;
        const notch = x >= 2 && y >= 2 && z >= 2;
        if (shell && !notch) g.add(x, y, z);
        if (notch && (x === 2 || y === 2 || z === 2)) g.add(x, y, z, 0.35);
      }
  g.box(-2, -2, -2, 1, 1, 1, 1);
  return g.points();
}

/** Pick-and-place arm: base, turret, two links, gripper. */
function robotArm(): Point[] {
  const g = new Grid();
  // base plate
  for (let x = -5; x <= 5; x++)
    for (let z = -5; z <= 5; z++) if (x * x + z * z <= 26) { g.add(x, -9, z); g.add(x, -8, z); }
  g.box(-2, -7, -2, 2, -5, 2);
  const shoulder = [0, -4, 0];
  const elbow = [5, 4, 0];
  const wrist = [12, 1, 0];
  g.segment(shoulder, elbow, 1.6);
  g.segment(elbow, wrist, 1.3);
  // joints
  g.segment([0, -4, -2], [0, -4, 2], 2.1, 1);
  g.segment([5, 4, -2], [5, 4, 2], 1.8, 1);
  // gripper
  g.box(12, -1, -2, 13, 2, 2, 1);
  g.segment([13, -1, -2], [13, -4, -2], 0.6, 1);
  g.segment([13, -1, 2], [13, -4, 2], 0.6, 1);
  return g.points().map(([x, y, z, a]) => [x - 3, y + 1, z, a]);
}

/** Four stacked node layers with a few weighted connections. */
function neuralLayers(): Point[] {
  const g = new Grid();
  const layers = [
    { x: -10, n: 7 },
    { x: -3, n: 9 },
    { x: 4, n: 9 },
    { x: 11, n: 5 },
  ];
  const nodes: number[][][] = [];
  layers.forEach(({ x, n }, li) => {
    const list: number[][] = [];
    const off = (n - 1);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const y = i * 2 - off;
        const z = j * 2 - off;
        const lit = hash(li * 97 + i * 13 + j) > 0.9 ? 1 : 0;
        g.add(x, y, z, lit);
        list.push([x, y, z]);
      }
    nodes.push(list);
  });
  for (let l = 0; l < nodes.length - 1; l++) {
    for (let k = 0; k < 7; k++) {
      const a = nodes[l][Math.floor(hash(l * 31 + k) * nodes[l].length)];
      const b = nodes[l + 1][Math.floor(hash(l * 53 + k * 7) * nodes[l + 1].length)];
      g.segment(a, b, 0.4, 0.25);
    }
  }
  return g.points();
}

/** Camera lens / eye: outer ring, iris, pupil. */
function lensEye(): Point[] {
  const g = new Grid();
  for (let x = -11; x <= 11; x++)
    for (let y = -11; y <= 11; y++) {
      const r = Math.hypot(x, y);
      if (r >= 9 && r <= 11) { g.add(x, y, 0); if (r <= 10) g.add(x, y, -1); }
      if (r >= 2.2 && r <= 6) g.add(x, y, 2, r < 4 ? 1 : 0.4);
      if (r >= 6 && r < 9 && (Math.round(Math.atan2(y, x) * 6) % 3 === 0)) g.add(x, y, 1);
    }
  return g.points();
}

/** Edge compute chip: die, raised core, pins on all sides. */
function chipGrid(): Point[] {
  const g = new Grid();
  g.box(-7, -1, -7, 7, 0, 7, 0);
  g.box(-3, 1, -3, 3, 2, 3, 1, true);
  for (let i = -6; i <= 6; i += 2) {
    g.segment([i, -0.5, 8], [i, -2, 11], 0.4);
    g.segment([i, -0.5, -8], [i, -2, -11], 0.4);
    g.segment([8, -0.5, i], [11, -2, i], 0.4);
    g.segment([-8, -0.5, i], [-11, -2, i], 0.4);
  }
  // traces
  for (let i = -5; i <= 5; i += 5) {
    g.segment([-6, 1, i], [-4, 1, i], 0.1, 0.6);
    g.segment([4, 1, i], [6, 1, i], 0.1, 0.6);
  }
  return g.points();
}

/**
 * All four capability marks side by side (arm, layers, lens, chip), one behind
 * each card. Each part gets its own turn so it reads well under a near-frontal group pose.
 */
function capabilities(): Point[] {
  const g = new Grid();
  const parts: { pts: Point[]; x: number; yaw: number; pitch: number }[] = [
    { pts: robotArm(), x: -39, yaw: -0.1, pitch: 0 },
    { pts: neuralLayers(), x: -13, yaw: -0.7, pitch: 0 },
    { pts: lensEye(), x: 13, yaw: -0.15, pitch: 0 },
    { pts: chipGrid(), x: 39, yaw: -0.4, pitch: 0.45 },
  ];
  for (const { pts, x: ox, yaw, pitch } of parts) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    for (const [x, y, z, a] of pts) {
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      g.add(x1 + ox, y * cp - z1 * sp, y * sp + z1 * cp, a);
    }
  }
  return g.points();
}

/** Rolling heightmap, sits behind the project grid. */
function terrain(): Point[] {
  const g = new Grid();
  for (let x = -24; x <= 24; x++)
    for (let z = -16; z <= 16; z++) {
      const y = Math.round(2.6 * Math.sin(x * 0.28) * Math.cos(z * 0.24) + 1.4 * Math.sin((x + z) * 0.15));
      g.add(x, y, z, y >= 3 ? 1 : 0);
    }
  return g.points();
}

/** 3x3x3 lattice of small modules, the "let's build" mark. */
function modules(): Point[] {
  const g = new Grid();
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (let k = -1; k <= 1; k++) {
        const cx = i * 5;
        const cy = j * 5;
        const cz = k * 5;
        const core = i === 0 && j === 0 && k === 0;
        g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, core ? 1 : (i + j + k) % 2 === 0 ? 0.55 : 0);
      }
  return g.points();
}

/** Loose sphere of voxels: intro state and ambient pages. */
function cloud(count: number): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < count; i++) {
    const u = hash(i * 3.1);
    const v = hash(i * 7.7 + 1);
    const w = hash(i * 1.3 + 2);
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = 8 + Math.cbrt(w) * 12;
    pts.push([
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta) * 0.6,
      r * Math.cos(phi) * 0.45,
      hash(i * 5.5) > 0.9 ? 1 : 0,
    ]);
  }
  return pts;
}

const builders: Record<Exclude<ShapeName, 'cloud'>, () => Point[]> = {
  logoCube,
  robotArm,
  neuralLayers,
  lensEye,
  chipGrid,
  capabilities,
  terrain,
  modules,
};

/* ─── Resampling ───────────────────────────────────────────────────────── */

const cache = new Map<string, VoxelShape>();

export function getShape(name: ShapeName, count: number): VoxelShape {
  const key = `${name}:${count}`;
  const hit = cache.get(key);
  if (hit) return hit;

  let pts = name === 'cloud' ? cloud(count) : builders[name]();

  // Too many points: keep an even random subset.
  if (pts.length > count) {
    pts = pts
      .map((p, i) => ({ p, r: hash(i + 0.5) }))
      .sort((a, b) => a.r - b.r)
      .slice(0, count)
      .map(({ p }) => p);
  }

  // Build bottom-up: lower voxels claim lower instance indices and settle first.
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  const span = Math.max(1, maxY - minY);
  const ordered = pts
    .map((p, i) => ({ p, o: (p[1] - minY) / span * 0.85 + hash(i * 9.1) * 0.15 }))
    .sort((a, b) => a.o - b.o);

  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const accents = new Float32Array(count);
  const order = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const visible = i < ordered.length;
    // Spare instances hide inside a real voxel and shrink to zero.
    const src = ordered[visible ? i : Math.floor(hash(i * 2.3) * ordered.length)];
    positions[i * 3] = src.p[0];
    positions[i * 3 + 1] = src.p[1];
    positions[i * 3 + 2] = src.p[2];
    scales[i] = visible ? 1 : 0;
    accents[i] = src.p[3];
    order[i] = src.o;
  }

  const shape = { positions, scales, accents, order };
  cache.set(key, shape);
  return shape;
}
