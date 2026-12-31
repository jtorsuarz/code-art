import { blend, mix, random, sheet, smooth, tube } from '../shapes.js';

// Change these lines and the mountain is yours.
const MAP = 'height = noise(x, z)';
const CLOSING = 'if (summit) plantFlag()';
const WISH = 'The summit is the deploy';
const CLIMB = 10; // the second when the climber sets off
const PEAK = 17;

const MEADOW = [84, 178, 104];
const FOREST = [38, 112, 84];
const ROCK = [150, 134, 150];
const SLATE = [86, 82, 116];
const SNOW = [240, 248, 255];
const LAMP = [255, 210, 90];
const FLAG = [255, 72, 104];
const CLOUD = [190, 208, 240];
const TAU = Math.PI * 2;
const FLOOR = -0.95;

// A grid of random numbers, joined with soft curves: that is noise.
const GRID = Array.from({ length: 256 }, random(24));
const cell = (i, j) => GRID[((i & 15) * 16 + (j & 15)) % 256];
function noise(x, z) {
  const [i, j] = [Math.floor(x), Math.floor(z)];
  const [a, b] = [smooth(0, 1, x - i), smooth(0, 1, z - j)];
  return mix(
    mix(cell(i, j), cell(i + 1, j), a),
    mix(cell(i, j + 1), cell(i + 1, j + 1), a), b);
}

// Four layers of noise, each one smaller. Folding them makes sharp ridges.
function height(x, z) {
  let [sum, size, zoom] = [0, 0.5, 2.1];
  for (let layer = 0; layer < 4; layer += 1) {
    const fold = 1 - Math.abs(noise(x * zoom + 9, z * zoom + 5) * 2 - 1);
    sum += fold * size;
    [size, zoom] = [size * 0.48, zoom * 2.1];
  }
  const cone = Math.max(0, 1 - Math.hypot(x, z) / 1.12);
  return cone ** 1.2 * 1.08 + sum * 0.62 * smooth(0, 0.45, cone);
}

// The same map three times, cut by height.
const slice = (from, to, count, paint) => sheet({
  at: (u, v) => {
    const [r, a] = [Math.sqrt(v) * 1.16, u * TAU];
    const [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
    return [x, FLOOR + height(x, z), z];
  },
  count, paint: () => SNOW,
}).filter(({ p }) => p[1] - FLOOR >= from && p[1] - FLOOR < to)
  .map((q) => ({ ...q, color: paint(q.p[1] - FLOOR, q.p) }));

function meadow() {
  const tree = (h, [x, , z]) => (noise(x * 30, z * 30) > 0.52 ? FOREST : MEADOW);
  return slice(-1, 0.44, 60000, tree);
}

function rock() {
  const layers = (h) => blend(SLATE, ROCK, Math.sin(h * 46) * 0.5 + 0.5);
  return slice(0.44, 0.92, 90000, layers);
}

function snow() {
  return slice(0.92, 9, 130000, (h) => blend(ROCK, SNOW, smooth(0.9, 1.02, h)));
}

// The highest point, found by looking at the middle of the map.
const TOP = (() => {
  let best = [0, 0, 0];
  for (let i = 0; i < 3600; i += 1) {
    const [x, z] = [(i % 60) / 100 - 0.3, Math.floor(i / 60) / 100 - 0.3];
    if (height(x, z) > best[1]) best = [x, height(x, z), z];
  }
  return [best[0], best[1] + FLOOR, best[2]];
})();

function flag() {
  const [x, y, z] = TOP;
  return [
    ...tube({
      path: (v) => [x, y + v * 0.3, z], radius: () => 0.012,
      count: 900, paint: () => SNOW,
    }),
    ...sheet({
      at: (u, v) => {
        const wave = Math.sin(u * 7) * 0.014;
        return [x + u * 0.26, y + 0.16 + v * 0.14 + wave, z];
      },
      count: 2400, glow: 1, paint: () => FLAG,
    }),
  ];
}

// The way up: almost two turns around the mountain, always closer to the top.
const path = (k) => {
  const [r, a] = [(1 - k) * 0.98, k * TAU * 1.8 + 0.6];
  const x = Math.sin(a) * r + TOP[0] * k;
  const z = Math.cos(a) * r + TOP[2] * k;
  return [x, FLOOR + height(x, z) + 0.035, z];
};

function climber(t) {
  const out = clouds(t);
  const done = t < 1.3 ? 1 : smooth(CLIMB, PEAK, t);
  if (t > 1.3 && t < CLIMB) return out;
  for (let i = 0; i <= 260 * done; i += 1) {
    const color = i > 260 * done - 5 ? SNOW : LAMP;
    out.push({ p: path(i / 260), color, glow: 1 });
  }
  return out;
}

function clouds(t) {
  const rng = random(17);
  return Array.from({ length: 5 }).flatMap((_, n) => {
    const a = (n / 5) * TAU + (t / 20) * TAU;
    const [far, y] = [0.95 + rng() * 0.15, 0.1 + rng() * 0.5];
    return Array.from({ length: 150 }, () => {
      const b = a + (rng() - 0.5) * 0.42;
      const p = [Math.sin(b) * far, y + (rng() - 0.5) * 0.09, Math.cos(b) * far];
      return { p, color: CLOUD, glow: 0.4 + rng() * 0.35 };
    });
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'mountain.js', seconds: 20, seed: 14, burst: 1.3,
  parts: [
    { make: meadow, at: 2.4, seconds: 2, then: 'height' },
    { make: rock, at: 4.6, seconds: 2 },
    { make: snow, at: 6.8, seconds: 2 },
    { make: flag, at: PEAK, seconds: 1 },
  ],
  after: [{ at: 8.6, fn: 'noise' }, { at: CLIMB, fn: 'path' }],
  live: climber,
  texts: (t) => [
    { text: MAP, y: 66, size: 40, alpha: fade(t, 2.6, CLIMB) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, CLIMB + 0.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 12, 30) },
  ],
  camera: (t) => ({ yaw: (t / 20) * TAU, tilt: 0.3, y: -0.1, zoom: 0.86 }),
};
