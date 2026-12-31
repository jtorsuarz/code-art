import { ball, blend, mix, random, sheet } from '../shapes.js';

// Change these lines and the iceberg is yours.
const ABOVE = 'return <Button />';
const BELOW = 'await db.query(everythingElse)';
const WISH = 'Nobody sees the backend';

const WHITE = [246, 252, 255];
const ICE = [150, 216, 255];
const CYAN = [64, 190, 232];
const DEEP = [34, 84, 190];
const ABYSS = [26, 40, 112];
const PAPER = [255, 250, 236];
const RED = [230, 58, 72];
const ORANGE = [255, 146, 60];
const TAU = Math.PI * 2;
const SEA = 0.42; // the height of the water

// Ice breaks in flat faces: every direction stops at the first plane it meets.
const cut = (seed, count) => {
  const rng = random(seed);
  const planes = Array.from({ length: count }, () => {
    const y = rng() * 2 - 1;
    const [a, r] = [rng() * TAU, Math.sqrt(1 - y * y)];
    const n = [Math.cos(a) * r, y, Math.sin(a) * r];
    return { n, far: 0.74 + rng() * 0.26, tone: rng() };
  });
  return (x, y, z) => planes.reduce((best, { n, far, tone }) => {
    const facing = x * n[0] + y * n[1] + z * n[2];
    const reach = facing > 0.05 ? far / facing : 9;
    return reach < best.reach ? { reach, tone } : best;
  }, { reach: 1.25, tone: 0.5 });
};

const block = ({ at, size, seed, faces, count, paint }) => {
  const face = cut(seed, faces);
  return ball({
    at, size, count,
    warp: (x, y, z) => [x, y, z].map((v) => v * face(x, y, z).reach),
    paint: (x, y, z) => paint(face(x, y, z).tone, y),
  });
};

// One part in ten: what everybody sees.
function tip() {
  const snow = (tone) => blend(ICE, WHITE, 0.35 + tone * 0.65);
  return [
    ...block({
      at: [-0.08, SEA + 0.12, 0], size: [0.4, 0.5, 0.34], seed: 5, faces: 26,
      count: 16000, paint: snow,
    }),
    ...block({
      at: [0.26, SEA + 0.02, 0.06], size: [0.28, 0.32, 0.28], seed: 9, faces: 22,
      count: 9000, paint: snow,
    }),
  ].filter(({ p }) => p[1] > SEA);
}

// The other nine: what holds it up.
function hidden() {
  return block({
    at: [0, SEA - 0.72, 0], size: [0.92, 0.86, 0.72], seed: 12, faces: 44,
    count: 60000,
    paint: (tone, y) => blend(DEEP, CYAN, 0.25 + tone * 0.5 + y * 0.35),
  }).filter(({ p }) => p[1] < SEA);
}

function sea() {
  return sheet({
    at: (u, v) => {
      const [x, z] = [mix(-2, 2, u), mix(-1.2, 0.95, v)];
      return [x, SEA + 0.012 * Math.sin(x * 9 + z * 4), z];
    },
    count: 26000, glow: 0.75,
    paint: (u, v) => {
      const foam = Math.sin(u * 60 + Math.sin(v * 25) * 2) > 0.7;
      return blend(CYAN, WHITE, foam ? 0.7 : 0);
    },
  });
}

function depths() {
  return sheet({
    at: (u, v) => [mix(-2.9, 2.9, u), SEA - v * 2.2, -1.25], count: 36000,
    paint: (u, v) => blend(DEEP, ABYSS, v), glow: 0.3,
  });
}

const BOAT = 0.78;

function boat() {
  const [x, z] = [BOAT, 0.4];
  const side = (s) => sheet({
    at: (u, v) => [
      x + (u - 0.5) * (0.24 + v * 0.2), SEA + v * 0.12,
      z + s * v * 0.07 * Math.sin(u * 3.14),
    ],
    count: 1600, paint: (u, v) => (v > 0.8 ? RED : PAPER),
  });
  const sail = sheet({
    at: (u, v) => [x + (u - 0.5) * 0.22 * (1 - v), SEA + 0.08 + v * 0.26, z],
    count: 1500, paint: () => PAPER,
  });
  return [...side(1), ...side(-1), ...sail];
}

const rock = (t) => ([x, y, z]) => {
  const a = 0.09 * Math.sin((t / 20) * TAU * 5);
  return [x - (y - SEA) * a, y + (x - BOAT) * a, z];
};

// Under the water there are bubbles and a few fish.
function life(t) {
  if (t > 1.3 && t < 9.4) return [];
  const rng = random(41);
  const bubbles = Array.from({ length: 170 }, (_, i) => {
    const [x, start, z] = [rng() * 3 - 1.5, rng(), rng() * 1.6 - 0.8];
    const age = (start + (t / 20) * (2 + (i % 3))) % 1;
    const p = [x + 0.03 * Math.sin(age * 20 + i), SEA - 1.8 + age * 1.76, z];
    return { p, color: ICE, glow: 0.4 + 0.5 * age };
  });
  return [...bubbles, ...fish(t)];
}

function fish(t) {
  return Array.from({ length: 7 }).flatMap((_, n) => {
    const a = (t / 20) * TAU + n * 0.34;
    const [r, y] = [1.18, SEA - 0.72 + 0.2 * Math.sin(n * 2.1)];
    const wag = Math.sin(t * TAU + n) * 0.02;
    return Array.from({ length: 90 }, (_, i) => {
      const k = i / 89;
      const tail = (k - 0.72) * 0.14;
      const tall = k < 0.72 ? 0.036 * Math.sin((k / 0.72) * 3) : tail;
      const at = a - k * 0.14;
      const h = (((i * 7) % 11) / 5 - 1) * tall;
      const p = [Math.cos(at) * (r + wag * k), y + h, Math.sin(at) * r];
      return { p, color: ORANGE, glow: 1 };
    });
  });
}

const deep = ([, y]) => (SEA - y) / 1.7;
const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'iceberg.js', seconds: 20, seed: 19, burst: 1.3,
  parts: [
    { make: sea, at: 2.4 },
    { make: tip, at: 3.6, seconds: 1.8, then: 'cut' },
    { make: boat, at: 5.6, move: rock },
    { make: depths, at: 7.4, seconds: 1.8, order: deep },
    { make: hidden, at: 8.8, seconds: 3, order: deep, then: 'block' },
  ],
  after: [
    { at: 12.4, fn: 'life' }, { at: 15.4, fn: 'fish' }, { at: 17.6, fn: 'cut' },
  ],
  live: life,
  texts: (t) => [
    { text: ABOVE, y: 66, size: 40, alpha: fade(t, 2.6, 8.4) },
    { text: BELOW, y: 66, size: 40, alpha: fade(t, 8.8, 19.6) },
    { text: WISH, y: 1190, size: 40, alpha: t < 1.3 ? 1 : fade(t, 12, 30) },
  ],
  camera: (t) => ({
    yaw: 0.35 * Math.sin((t / 20) * TAU), tilt: 0.1, y: -0.2, zoom: 0.92,
  }),
};
