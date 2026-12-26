import { blend, clamp, mix, random, rotate, sheet, tube } from '../shapes.js';

// Change these lines and the rose is yours.
const OPENING = 'git init rosa';
const CLOSING = 'git commit -m "florece"';
const PHRASE = 'Florece a tu ritmo';

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const NIGHT = [120, 10, 60];
const PINK = [255, 74, 150];
const LIGHT = [255, 178, 212];
const GREEN = [38, 150, 92];
const LEAF = [70, 205, 130];

// One petal: k = 0 is the closed heart, k = 1 the outer ring.
export function petal(k, angle, { night, pink, light }, count) {
  const width = mix(1.35, 0.82, k);
  const paint = (u, v) => {
    const rim = clamp((v - 0.9) * 10 + (Math.abs(u - 0.5) - 0.44) * 12);
    return blend(blend(night, pink, clamp(v * 1.7 - 0.6)), light, rim);
  };
  return sheet({
    count, paint,
    at: (u, v) => {
      const side = (u - 0.5) * 2;
      const a = angle + side * width * (0.35 + 0.65 * v);
      const tip = v * (1 - 0.24 * side ** 4);
      const open = mix(0.03, 0.4, k) * tip ** 0.7;
      const r = 0.04 + k * 0.12 + open + 0.12 * k * tip ** 7;
      const ruffle = 0.02 * Math.sin(side * 7 + k * 40) * v * v * k;
      const h = mix(0.66, 0.42, k) * tip - 0.1 * k * tip ** 7 + ruffle;
      return [Math.sin(a) * r, h, Math.cos(a) * r];
    },
  });
}

// Each petal turns the golden angle, so none hides the next.
export function flower({ from = 0, to = 24, total = 24, count = 2600, colors }) {
  const out = [];
  for (let i = from; i < to; i += 1) {
    out.push(...petal(i / (total - 1), i * GOLDEN, colors, count));
  }
  return out;
}

// Moves a flower to its place, tilted `lean` towards `side`.
export function place(points, { at, size = 1, lean = 0, side = 0 }) {
  const turn = [lean, side, 0];
  return points.map((q) => ({
    ...q, n: rotate(q.n, turn),
    p: rotate(q.p, turn).map((v, i) => v * size + at[i]),
  }));
}

const colors = { night: NIGHT, pink: PINK, light: LIGHT };
const top = { at: [0, 0.22, 0], size: 1.3, lean: 0.12 };

const curve = (v) => [
  0.1 * Math.sin(v * 2.6) - 0.05, mix(-1.45, 0.26, v), -0.05 + 0.05 * v,
];

function stem() {
  const paint = (v, u) => blend(GREEN, LEAF, u * 0.5);
  return tube({ path: curve, radius: () => 0.036, count: 9000, paint });
}

function leaves() {
  return [[0.3, 1], [0.5, -1], [0.68, 1]].flatMap(([v, side]) => {
    const root = curve(v);
    return sheet({
      count: 9000,
      paint: (u, w) => blend(GREEN, LEAF, Math.abs(u - 0.5) < 0.05 ? 0 : w),
      at: (u, w) => {
        const half = 0.17 * Math.sin(Math.PI * w ** 0.8) * (u - 0.5) * 2;
        const x = root[0] + side * w * 0.62;
        const y = root[1] + Math.sin(w * 2.4) * 0.2 + half * 0.75;
        return [x, y, root[2] + half * 0.7 + w * 0.16];
      },
    });
  });
}

function bud() {
  return place(flower({ to: 9, colors, count: 3400 }), top);
}

function bloom() {
  return place(flower({ from: 9, colors, count: 4600 }), top);
}

const ring = (p) => Math.hypot(p[0], p[2]);

// Loose petals that fall in circles, each on its own clock.
function drift(t) {
  const rng = random(9);
  return Array.from({ length: 70 }, () => {
    const age = (t / 20 + rng()) % 1;
    const a = rng() * 6.28 + age * 6.28 * 2;
    const r = 0.6 + rng() * 0.6;
    const at = [Math.cos(a) * r, 1.7 - age * 3.4, Math.sin(a) * r];
    return { p: at, color: PINK, glow: 0.9 };
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'rose.js', seconds: 20, seed: 11, burst: 1.3,
  parts: [
    { make: stem, at: 2.4 },
    { make: leaves, at: 4.2 },
    { make: bud, at: 6.2, then: 'petal' },
    { make: bloom, at: 8.6, seconds: 2.4, order: ring },
  ],
  after: [{ at: 11.6, fn: 'drift' }],
  live: drift,
  texts: (t) => [
    { text: `$ ${OPENING}`, y: 66, size: 40, alpha: fade(t, 2.6, 9) },
    { text: `$ ${CLOSING}`, y: 66, size: 40, alpha: fade(t, 12, 19.6) },
    { text: PHRASE, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 12, 30) },
  ],
  camera: (t) => ({
    yaw: (t / 20) * Math.PI * 2, tilt: 0.55, y: -0.06, zoom: 0.96,
  }),
};
