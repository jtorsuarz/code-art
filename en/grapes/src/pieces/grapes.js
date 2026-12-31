import { ball, blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the grapes are yours.
const LOOP = 'for (let n = 1; n <= 12; n++)';
const WISH = 'Twelve grapes, twelve wishes';
const FIRST = 12.5; // the second of the first stroke
const EVERY = 0.5;

const DARK = [30, 92, 60];
const GREEN = [120, 214, 96];
const PALE = [226, 255, 176];
const GOLD = [255, 206, 92];
const WOOD = [150, 98, 60];
const TAU = Math.PI * 2;
const SIZE = 0.3;

// Twelve grapes in four rings: [how many, height, distance to the middle].
const RINGS = [[4, 0.36, 0.4], [4, -0.06, 0.38], [3, -0.48, 0.29], [1, -0.88, 0]];
const GRAPES = RINGS.flatMap(([many, y, r], ring) =>
  Array.from({ length: many }, (_, i) => {
    const a = (i / many) * TAU + ring * 0.75;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  }));

function branch() {
  const across = tube({
    path: (v) => [mix(-0.85, 0.85, v), 1.12 + 0.07 * Math.sin(v * 7), 0],
    radius: (v) => 0.05 - 0.02 * v, count: 7000,
    paint: (v, u) => blend(WOOD, GOLD, u * 0.4),
  });
  const down = tube({
    path: (v) => [0.05 * Math.sin(v * 3), mix(1.12, 0.3, v), 0],
    radius: () => 0.034, count: 4000,
    paint: (v) => blend(WOOD, GREEN, v),
  });
  return [...across, ...down];
}

// Five points and a wavy edge: the leaf of a vine.
function leaf() {
  const one = (x, side, lean) => sheet({
    count: 11000,
    at: (u, v) => {
      const a = u * TAU;
      const lobe = 0.72 + 0.28 * Math.abs(Math.cos(a * 2.5));
      const r = v * 0.42 * lobe;
      const y = 0.88 + Math.cos(a) * r;
      return [x + side * Math.sin(a) * r, y, 0.16 + lean * r + v * v * 0.08];
    },
    paint: (u, v) => {
      const vein = Math.abs(Math.sin(u * TAU * 2.5)) < 0.16;
      return vein ? PALE : blend(DARK, GREEN, v * 0.8);
    },
  });
  return [...one(-0.5, 1, 0.3), ...one(0.55, -1, 0.2)];
}

// A thin curl that looks for something to hold.
function tendril() {
  return tube({
    path: (v) => {
      const r = 0.12 * (1 - v * 0.6);
      const a = v * TAU * 3;
      return [0.78 + Math.sin(a) * r, 1.05 - v * 0.75, Math.cos(a) * r];
    },
    radius: () => 0.014, count: 4200,
    paint: (v) => blend(GREEN, PALE, v),
  });
}

// The loop of the film: twelve turns, twelve grapes.
function grapes() {
  const out = [];
  for (let i = 0; i < 12; i += 1) {
    out.push(...ball({
      at: GRAPES[i], size: [SIZE, SIZE * 1.12, SIZE], count: 9000,
      paint: (x, y) => blend(DARK, PALE, 0.42 + y * 0.34 - x * 0.16),
    }));
  }
  return out;
}

const strokes = (t) =>
  Math.max(0, Math.min(12, Math.floor((t - FIRST) / EVERY) + 1));

// Each stroke of the clock lights one more grape and throws sparks.
function strike(t) {
  const out = [];
  const rng = random(12);
  for (let i = 0; i < strokes(t); i += 1) {
    const age = t - FIRST - i * EVERY;
    const glow = 0.95 * Math.min(1, (19.7 - t) * 2);
    const at = GRAPES[i];
    if (glow > 0.05) {
      const size = [SIZE * 1.03, SIZE * 1.15, SIZE * 1.03];
      const shell = ball({ at, size, count: 4200, paint: () => GOLD });
      for (const { p, n } of shell) {
        out.push({ p, color: GOLD, glow: glow * (0.6 + 0.4 * n[1]) });
      }
    }
    for (let k = 0; k < 26; k += 1) {
      const [a, up] = [rng() * TAU, rng() * 1.2];
      if (age > 0.9) continue;
      const r = SIZE + age * 0.9;
      const y = at[1] + age * up - age * age * 0.9;
      const p = [at[0] + Math.cos(a) * r, y, at[2] + Math.sin(a) * r];
      out.push({ p, color: GOLD, glow: 1 - age });
    }
  }
  return out;
}

// The grape a point belongs to: they arrive one after another.
const turn = (p) => {
  const far = GRAPES.map((g) => Math.hypot(...g.map((v, k) => v - p[k])));
  return far.indexOf(Math.min(...far)) / 11;
};
const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'grapes.js', seconds: 20, seed: 30, burst: 1.3,
  parts: [
    { make: branch, at: 2.4 },
    { make: leaf, at: 3.9 },
    { make: tendril, at: 5.3, seconds: 1 },
    { make: grapes, at: 6.4, seconds: 5.4, order: turn },
  ],
  after: [{ at: FIRST, fn: 'strike' }],
  live: strike,
  texts: (t) => [
    { text: LOOP, y: 66, size: 40, alpha: fade(t, 6.4, 12.4) },
    {
      text: `grape ${strokes(t)} of 12`, y: 66, size: 46,
      alpha: fade(t, FIRST, 19.6),
    },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, FIRST, 30) },
  ],
  camera: (t) => ({ yaw: (t / 20) * TAU, tilt: 0.1, y: 0.1, zoom: 0.86 }),
};
