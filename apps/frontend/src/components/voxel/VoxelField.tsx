'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getShape, hash, type VoxelShape } from './shapes';
import { sceneTime, voxelStore, type VoxelKeyframe } from './store';

const ACCENT = new THREE.Color('#fd761a');

/** Material and lighting per site theme. Fog matches the page background. */
const PALETTE = {
  dark: { base: '#2a2d34', hot: '#ffb070', fog: '#0b0c0e', ambient: 0.55, key: 2.2, rim: 600 },
  light: { base: '#e3e5ea', hot: '#ff8f3d', fog: '#f5f5f6', ambient: 1.25, key: 1.6, rim: 260 },
} as const;

const VOXEL = 0.86;
const INTRO_SECONDS = 1.8;
const POINTER_RADIUS = 5;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const damp = (from: number, to: number, lambda: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-lambda * dt));

type Props = { count: number; reduced: boolean; wide: boolean; lite?: boolean };

function Field({ count, reduced, wide, lite = false }: Props) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.PointLight>(null);
  const { camera, scene } = useThree();
  const look = useMemo(
    () => ({ theme: '', base: new THREE.Color(PALETTE.dark.base), hot: new THREE.Color(PALETTE.dark.hot) }),
    [],
  );

  // Per-instance runtime state, allocated once.
  const state = useMemo(() => {
    const seed = new Float32Array(count);
    // Per-voxel scatter direction (xyz, -1..1) and drift speeds/phases, so no two move together.
    const stray = new Float32Array(count * 3);
    const bob = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      seed[i] = hash(i * 4.7);
      for (let k = 0; k < 3; k++) stray[i * 3 + k] = hash(i * 7.3 + k * 101.9 + 0.31) * 2 - 1;
      bob[i * 4] = 0.25 + hash(i * 3.1 + 11.7) * 0.5;
      bob[i * 4 + 1] = hash(i * 5.9 + 23.3) * Math.PI * 2;
      bob[i * 4 + 2] = 0.6 + hash(i * 8.3 + 37.1) * 0.7;
      bob[i * 4 + 3] = hash(i * 2.3 + 53.9) * Math.PI * 2;
    }
    return {
      seed,
      stray,
      bob,
      disp: new Float32Array(count * 3),
      heat: new Float32Array(count),
      current: new Float32Array(count * 3),
      snapshot: null as VoxelShape | null,
      version: -1,
      shapes: [] as VoxelShape[],
      frames: [] as VoxelKeyframe[],
      intro: reduced ? 1 : 0,
      fade: 1,
      t: 0,
      tilt: { x: 0, y: 0 },
    };
  }, [count, reduced]);

  const color = useMemo(() => new THREE.Color(), []);
  const ray = useMemo(() => new THREE.Ray(), []);
  const inv = useMemo(() => new THREE.Matrix4(), []);
  const ndc = useMemo(() => new THREE.Vector3(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -4), []);
  const hit = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < count; i++) m.setColorAt(i, look.base);
    if (m.instanceColor) m.instanceColor.setUsage(THREE.DynamicDrawUsage);
  }, [count, look]);

  useFrame((frame, rawDt) => {
    const m = mesh.current;
    const g = group.current;
    if (!m || !g) return;
    // Cap large gaps (tab switches) but keep time honest on slow GPUs.
    const dt = Math.min(rawDt, 0.1);

    if (look.theme !== voxelStore.theme) {
      const p = PALETTE[voxelStore.theme];
      look.theme = voxelStore.theme;
      look.base.set(p.base);
      look.hot.set(p.hot);
      if (scene.fog instanceof THREE.Fog) scene.fog.color.set(p.fog);
      if (ambient.current) ambient.current.intensity = p.ambient;
      if (key.current) key.current.intensity = p.key;
      if (rim.current) rim.current.intensity = p.rim;
    }
    const time = frame.clock.elapsedTime;

    // Rebuild targets when the page swaps scenes. The current pose becomes the
    // starting keyframe, so route changes morph instead of snapping.
    if (state.version !== voxelStore.version || state.shapes.length === 0) {
      const first = state.version === -1;
      state.version = voxelStore.version;
      state.frames = voxelStore.keyframes;
      const start: VoxelShape = first
        ? getShape('cloud', count)
        : {
            positions: state.current.slice(),
            scales: new Float32Array(count).fill(1),
            accents: new Float32Array(count),
            order: getShape('cloud', count).order,
          };
      state.snapshot = start;
      state.shapes = state.frames.map((f) => getShape(f.shape, count));
      // Calm scenes fade in already built instead of flying into place.
      const calmScene = !!state.frames[0].calm;
      state.intro = reduced || calmScene ? 1 : 0;
      state.fade = calmScene && !reduced ? 0 : 1;
      state.t = sceneTime();
    }

    state.intro = Math.min(1, state.intro + dt / INTRO_SECONDS);
    state.fade = Math.min(1, state.fade + dt);
    const target = sceneTime();
    state.t = reduced ? target : damp(state.t, target, 6, dt);

    // Timeline position, with the intro snapshot prepended as keyframe -1.
    const shapes = state.shapes;
    const frames = state.frames;
    const last = shapes.length - 1;
    let a: VoxelShape;
    let b: VoxelShape;
    let fa: VoxelKeyframe;
    let fb: VoxelKeyframe;
    let f: number;
    if (state.intro < 1) {
      a = state.snapshot!;
      b = shapes[0];
      fa = frames[0];
      fb = frames[0];
      f = state.intro;
    } else {
      const k = Math.min(Math.floor(state.t), last);
      a = shapes[k];
      b = shapes[Math.min(k + 1, last)];
      fa = frames[k];
      fb = frames[Math.min(k + 1, last)];
      // Hold each shape for the outer 20% of its segment so it reads as finished
      // before it starts breaking apart into the next one.
      f = k >= last ? 0 : clamp01((state.t - k - 0.2) / 0.6);
    }

    // Group pose: blend keyframe placement, idle sway, pointer tilt.
    const gf = ease(clamp01(f));
    const mix = (x = 0, y = 0) => x + (y - x) * gf;
    const xScale = wide ? 1 : 0;
    g.position.x = mix(fa.x, fb.x) * xScale;
    g.position.y = mix(fa.y, fb.y) + (wide ? 0 : 6);
    const s = mix(fa.scale ?? 1, fb.scale ?? 1) * (wide ? 1 : 0.45);
    g.scale.setScalar(s);
    const p = voxelStore.pointer;
    const tilting = p.active && !reduced;
    const pointerActive = tilting && !fa.calm;
    state.tilt.x = damp(state.tilt.x, tilting ? p.y * 0.22 : 0, 3, dt);
    state.tilt.y = damp(state.tilt.y, tilting ? p.x * 0.35 : 0, 3, dt);
    const sway = reduced ? 0 : Math.sin(time * 0.18) * 0.35;
    g.rotation.y = mix(fa.yaw ?? -0.6, fb.yaw ?? -0.6) + sway + state.tilt.y;
    g.rotation.x = mix(fa.pitch ?? 0.45, fb.pitch ?? 0.45) - state.tilt.x;
    g.updateMatrixWorld();

    // Dimming is done on the canvas element: transparent instanced cubes sort badly.
    const dim = (mix(fa.dim ?? 1, fb.dim ?? 1) * state.fade).toFixed(3);
    const el = frame.gl.domElement;
    if (el.style.opacity !== dim) el.style.opacity = dim;

    // Pointer ray in the group's local space.
    let pointerOn = false;
    if (pointerActive) {
      ndc.set(p.x, p.y, 0.5).unproject(camera);
      ray.origin.copy(camera.position);
      ray.direction.copy(ndc.sub(camera.position).normalize());
      if (light.current && ray.intersectPlane(plane, hit)) {
        light.current.position.set(hit.x, hit.y, hit.z + 6);
      }
      inv.copy(g.matrixWorld).invert();
      ray.applyMatrix4(inv);
      pointerOn = true;
    }
    if (light.current) {
      light.current.intensity = damp(light.current.intensity, pointerOn ? 220 : 0, 4, dt);
    }

    // The intro snapshot already contains any scatter, so it starts from zero.
    const inIntro = state.intro < 1;
    const scatterA = inIntro ? 0 : fa.scatter ?? 0;
    const scatterB = fb.scatter ?? 0;
    const driftA = inIntro ? 0 : fa.drift ?? 0;
    const driftB = fb.drift ?? 0;

    const arr = m.instanceMatrix.array as Float32Array;
    const ox = ray.origin.x, oy = ray.origin.y, oz = ray.origin.z;
    const rx = ray.direction.x, ry = ray.direction.y, rz = ray.direction.z;
    const radius = POINTER_RADIUS / Math.max(s, 0.3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Staggered morph: each voxel travels inside its own window of the segment,
      // ordered by the target shape's build order (bottom-up).
      const delay = b.order[i] * 0.55;
      const local = reduced ? (f >= 0.5 ? 1 : 0) : clamp01((f - delay) / 0.45);
      const e = ease(local);
      const hop = Math.sin(Math.PI * e) * (2.5 + state.seed[i] * 4);

      let x = a.positions[i3] + (b.positions[i3] - a.positions[i3]) * e;
      let y = a.positions[i3 + 1] + (b.positions[i3 + 1] - a.positions[i3 + 1]) * e + hop;
      let z = a.positions[i3 + 2] + (b.positions[i3 + 2] - a.positions[i3 + 2]) * e;
      let sc = (a.scales[i] + (b.scales[i] - a.scales[i]) * e) * (1 - 0.35 * Math.sin(Math.PI * e));
      const acc = a.accents[i] + (b.accents[i] - a.accents[i]) * e;

      const scatter = scatterA + (scatterB - scatterA) * e;
      if (scatter > 0) {
        x += state.stray[i3] * scatter;
        y += state.stray[i3 + 1] * scatter;
        z += state.stray[i3 + 2] * scatter;
      }

      if (!reduced) {
        y += Math.sin(time * 1.1 + state.seed[i] * 6.283) * 0.06;
        const drift = driftA + (driftB - driftA) * e;
        if (drift > 0) {
          const i4 = i * 4;
          y += drift * (0.65 * Math.sin(time * state.bob[i4] + state.bob[i4 + 1])
            + 0.35 * Math.sin(time * state.bob[i4 + 2] + state.bob[i4 + 3]));
        }
      }

      // Pointer: part voxels away from the cursor ray and heat them up.
      let tx = 0, ty = 0, tz = 0, th = 0;
      if (pointerOn && sc > 0) {
        const px = x - ox, py = y - oy, pz = z - oz;
        const along = px * rx + py * ry + pz * rz;
        const cx = px - along * rx, cy = py - along * ry, cz = pz - along * rz;
        const d = Math.sqrt(cx * cx + cy * cy + cz * cz);
        if (d < radius) {
          const k = 1 - d / radius;
          const push = (k * k * 3.2) / (d + 0.001);
          tx = cx * push;
          ty = cy * push + k * 1.5;
          tz = cz * push;
          th = k;
        }
      }
      const lam = th > 0 ? 14 : 5;
      state.disp[i3] = damp(state.disp[i3], tx, lam, dt);
      state.disp[i3 + 1] = damp(state.disp[i3 + 1], ty, lam, dt);
      state.disp[i3 + 2] = damp(state.disp[i3 + 2], tz, lam, dt);
      state.heat[i] = damp(state.heat[i], th, th > state.heat[i] ? 12 : 2.5, dt);

      x += state.disp[i3];
      y += state.disp[i3 + 1];
      z += state.disp[i3 + 2];
      state.current[i3] = x;
      state.current[i3 + 1] = y;
      state.current[i3 + 2] = z;

      sc *= VOXEL;
      const o = i * 16;
      arr[o] = sc; arr[o + 1] = 0; arr[o + 2] = 0; arr[o + 3] = 0;
      arr[o + 4] = 0; arr[o + 5] = sc; arr[o + 6] = 0; arr[o + 7] = 0;
      arr[o + 8] = 0; arr[o + 9] = 0; arr[o + 10] = sc; arr[o + 11] = 0;
      arr[o + 12] = x; arr[o + 13] = y; arr[o + 14] = z; arr[o + 15] = 1;

      color.copy(look.base).lerp(ACCENT, Math.min(1, acc));
      if (state.heat[i] > 0.01) color.lerp(look.hot, state.heat[i] * 0.85);
      m.setColorAt(i, color);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.55} />
      <directionalLight ref={key} position={[8, 14, 10]} intensity={2.2} />
      <directionalLight position={[-12, -4, -6]} intensity={0.5} color="#9fb4ff" />
      <pointLight ref={rim} position={[-18, -10, 6]} intensity={600} distance={70} color="#fd761a" />
      {/* Cursor glow: mouse only, so phones skip this light */}
      {!lite && <pointLight ref={light} position={[0, 0, 10]} intensity={0} distance={26} color="#ff8a3a" />}
      <group ref={group}>
        <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
          <boxGeometry args={[1, 1, 1]} />
          {lite ? <meshLambertMaterial /> : <meshStandardMaterial roughness={0.55} metalness={0.15} />}
        </instancedMesh>
      </group>
    </>
  );
}

/** On lite devices, render at about 30 fps instead of the display rate (60 to 120 Hz). */
function FrameCap({ fps }: { fps: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') invalidate();
    }, 1000 / fps);
    return () => window.clearInterval(id);
  }, [invalidate, fps]);
  return null;
}

export default function VoxelField({ paused = false, ...props }: Props & { paused?: boolean }) {
  const lite = !!props.lite;
  return (
    <Canvas
      dpr={lite ? 1 : [1, 1.5]}
      frameloop={paused ? 'never' : lite ? 'demand' : 'always'}
      camera={{ position: [0, 0, 60], fov: 35, near: 1, far: 200 }}
      gl={{ antialias: !lite, alpha: true, powerPreference: lite ? 'low-power' : 'high-performance' }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.Fog('#0b0c0e', 45, 95);
      }}
    >
      {lite && !paused && <FrameCap fps={30} />}
      <Field {...props} />
    </Canvas>
  );
}
