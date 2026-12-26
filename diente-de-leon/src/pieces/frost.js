import { ball, blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the flower is yours.
const OPENING = 'git clone invierno';
const CLOSING = 'git push --all';
const WISH = 'Pide un deseo';

const DEEP = [34, 82, 150];
const ICE = [110, 196, 255];
const WHITE = [236, 248, 255];
const ROSE = [255, 120, 176];
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const HEART = [0, 0.42, 0];
const SEEDS = 64;

// Directions spread evenly over a ball, one per seed.
const aim = (i) => {
  const y = 1 - (2 * (i + 0.5)) / SEEDS;
  const r = Math.sqrt(1 - y * y);
  return [Math.cos(i * GOLDEN) * r, y, Math.sin(i * GOLDEN) * r];
};
const along = (d, r) => d.map((v, k) => HEART[k] + v * r);

const curve = (v) => [
  0.12 * Math.sin(v * 3) * (1 - v), mix(-1.3, HEART[1], v), 0,
];

function stem() {
  return tube({
    path: curve, radius: (v) => 0.034 - 0.012 * v, count: 9000,
    paint: (v) => blend(DEEP, ICE, v),
  });
}

// Long leaves with teeth, like the plant has, but frozen.
function leaves() {
  return [0, 1, 2, 3, 4].flatMap((i) => {
    const a = i * 1.257 + 0.4;
    return sheet({
      count: 6500,
      at: (u, v) => {
        const tooth = 0.6 + 0.4 * Math.abs(Math.sin(v * 14));
        const half = (u - 0.5) * 0.3 * Math.sin(Math.PI * v ** 0.6) * tooth;
        const r = 0.03 + v * 0.72;
        const y = -1.28 + Math.sin(v * 2.3) * 0.26 + Math.abs(half) * 0.4;
        const [s, c] = [Math.sin(a), Math.cos(a)];
        return [s * r + c * half, y, c * r - s * half];
      },
      paint: (u, v) => blend(DEEP, WHITE, Math.abs(u - 0.5) * 1.2 + v * 0.2),
    });
  });
}

function heart() {
  return ball({
    at: HEART, size: [0.13, 0.12, 0.13], count: 9000,
    paint: (x, y) => blend(ROSE, WHITE, Math.max(0, y) * 0.6),
  });
}

// One thread of ice from the heart to each snowflake.
function threads() {
  return Array.from({ length: SEEDS }).flatMap((_, i) => {
    const d = aim(i);
    return tube({
      path: (v) => along(d, mix(0.1, 0.7, v)), radius: () => 0.005,
      count: 420, paint: (v) => blend(ROSE, ICE, v * 1.4 > 1 ? 1 : v * 1.4),
      glow: 0.6,
    });
  });
}

// Six arms with two small twigs each: a snowflake facing direction d.
function flake(d, at, size, dots = 9) {
  const flat = Math.hypot(d[0], d[2]) || 1;
  const side = [d[2] / flat, 0, -d[0] / flat];
  const up = [
    d[1] * side[2], d[2] * side[0] - d[0] * side[2], -d[1] * side[0],
  ];
  const out = [];
  const put = (x, y, k) => out.push({
    p: at.map((v, j) => v + (side[j] * x + up[j] * y) * size),
    color: blend(ICE, WHITE, k), glow: 0.7 + 0.4 * k, n: d,
  });
  for (let arm = 0; arm < 6; arm += 1) {
    const a = (arm / 6) * TAU;
    for (let k = 0; k <= dots; k += 1) {
      const r = k / dots;
      put(Math.cos(a) * r, Math.sin(a) * r, r);
      for (const twig of [-1, 1]) {
        const b = a + twig * 1.05;
        const x = Math.cos(a) * 0.55 + Math.cos(b) * r * 0.35;
        put(x, Math.sin(a) * 0.55 + Math.sin(b) * r * 0.35, 0.5);
      }
    }
  }
  return out;
}

function flakes() {
  return Array.from({ length: SEEDS }).flatMap((_, i) => {
    const d = aim(i);
    return flake(d, along(d, 0.7), 0.135, 16);
  });
}

// The wind takes a copy of the lower seeds: to the right and away.
function wind(t) {
  const rng = random(8);
  const out = [];
  for (let i = 0; i < 52; i += 1) {
    const [start, lift, sway] = [13.2 + rng() * 3, rng(), rng() * 6];
    const age = (t - start) / 3.4;
    const d = aim(Math.floor(rng() * SEEDS));
    if (age <= 0 || age >= 1 || d[1] > 0.3) continue;
    const p = along(d, 0.7);
    const at = [
      p[0] + age * (1 + lift) + Math.sin(age * 6 + sway) * 0.08,
      p[1] + age * age * 0.4 * lift, p[2],
    ];
    out.push(...flake(d, at, 0.12 * (1 - age * 0.5)));
  }
  for (let i = 0; i < 110; i += 1) {
    const age = (t / 20 + rng()) % 1;
    const p = [(rng() - 0.5) * 2.6 + age * 0.3, 1.6 - age * 3.1, rng() - 0.5];
    out.push({ p, color: ICE, glow: 0.3 + rng() * 0.4, still: true });
  }
  return out;
}

const far = (p) => Math.min(1, Math.hypot(p[0], p[1] - HEART[1], p[2]) / 0.8);
const turn = (p) => (Math.atan2(p[0], p[1] - HEART[1]) + Math.PI) / TAU;
const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'frost.js', seconds: 20, seed: 12, burst: 1.3,
  parts: [
    { make: stem, at: 2.4 },
    { make: leaves, at: 3.9 },
    { make: heart, at: 5.6, seconds: 1 },
    { make: threads, at: 6.8, seconds: 1.8, order: far },
    { make: flakes, at: 8.8, seconds: 3, then: 'flake', order: turn },
  ],
  after: [{ at: 13.2, fn: 'wind' }],
  live: wind,
  texts: (t) => [
    { text: `$ ${OPENING}`, y: 66, size: 40, alpha: fade(t, 2.6, 9) },
    { text: `$ ${CLOSING}`, y: 66, size: 40, alpha: fade(t, 13.2, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 13.2, 30) },
  ],
  camera: (t) => ({ yaw: (t / 20) * TAU, tilt: 0.14, y: -0.1, zoom: 0.9 }),
};
