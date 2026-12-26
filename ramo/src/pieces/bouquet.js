import { blend, mix, random, sheet, tube } from '../shapes.js';
import { flower, place } from './rose.js';

// Change these lines and the flowers are yours.
const NAME = 'para ti';
const OPENING = 'git add flores';
const CLOSING = 'git commit -m "te quiero"';
const PETALS = {
  night: [70, 4, 24], pink: [214, 24, 66], light: [255, 132, 160],
};

const GREEN = [30, 128, 84];
const MINT = [84, 214, 150];
const WINE = [150, 16, 52];
const TAU = Math.PI * 2;

// One rose in the middle and six around it: [lean, side].
const AROUND = [0, 1, 2, 3, 4, 5].map((i) => [0.86, (i / 6) * TAU + 0.3]);
const SPOTS = [[0.05, 0], ...AROUND];

const spot = ([lean, side], r = 0.62) => [
  Math.sin(lean) * Math.sin(side) * r,
  0.12 + Math.cos(lean) * r,
  Math.sin(lean) * Math.cos(side) * r,
];

// The stems cross at the knot and open again below it.
function stems() {
  return SPOTS.flatMap((s, i) => {
    const end = spot(s);
    const [x, z] = [Math.sin(s[1]) * s[0], Math.cos(s[1]) * s[0]];
    const knot = [x * 0.07, -0.62, z * 0.07];
    const foot = [-x * 0.32, -1.2 - (i % 3) * 0.05, -z * 0.32];
    const path = (v) => knot.map((k, j) => (v < 0.4
      ? mix(foot[j], k, v / 0.4) : mix(k, end[j], (v - 0.4) / 0.6)));
    const paint = (v, u) => blend(GREEN, MINT, u * 0.4);
    return tube({ path, radius: () => 0.028, count: 5200, paint });
  });
}

const wound = (v) => Math.abs(Math.sin(v * TAU * 2));

// A ribbon wound four times around the knot.
function ribbon() {
  return sheet({
    count: 14000,
    at: (u, v) => {
      const a = u * TAU;
      const r = 0.115 + 0.012 * wound(v);
      return [Math.sin(a) * r, -0.72 + v * 0.2, Math.cos(a) * r];
    },
    paint: (u, v) => blend(WINE, PETALS.pink, wound(v) ** 2),
  });
}

function leaves() {
  const rng = random(4);
  return Array.from({ length: 22 }).flatMap((_, i) => {
    const a = i * 2.4;
    const y = rng() * 0.2 - 0.2;
    const long = 0.4 + rng() * 0.16;
    const at = (u, v) => {
      const s = (u - 0.5) * 0.5 * Math.sin(Math.PI * v ** 0.7);
      const r = 0.36 + v * long;
      const [x, z] = [Math.sin(a + s) * r, Math.cos(a + s) * r];
      return [x, y + Math.sin(v * 2.2) * 0.22, z];
    };
    return sheet({ at, count: 900, paint: (u, v) => blend(GREEN, MINT, v) });
  });
}

function roses() {
  const one = flower({ total: 18, to: 18, count: 1100, colors: PETALS });
  return SPOTS.flatMap((s) => place(one, {
    at: spot(s, 0.5), size: 0.72, lean: s[0], side: s[1],
  }));
}

// Loose petals fall around the flowers, each on its own clock.
function petals(t) {
  const rng = random(3);
  return Array.from({ length: 70 }, () => {
    const age = (t / 10 + rng()) % 1;
    const a = rng() * TAU + age * 5;
    const r = 0.8 + rng() * 0.4;
    const p = [Math.cos(a) * r, 1.5 - age * 3.2, Math.sin(a) * r];
    return { p, color: PETALS.pink };
  });
}

const turnOf = (p) => (Math.atan2(p[0], p[2]) + Math.PI) / TAU;
const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'bouquet.js', seconds: 20, seed: 5, burst: 1.3,
  parts: [
    { make: stems, at: 2.4 },
    { make: ribbon, at: 4.4, seconds: 1 },
    { make: leaves, at: 5.6 },
    { make: roses, at: 7.6, seconds: 3.4, order: turnOf },
  ],
  after: [{ at: 11.8, fn: 'petals' }],
  live: petals,
  texts: (t) => [
    { text: `$ ${OPENING}`, y: 80, size: 40, alpha: fade(t, 2.6, 9) },
    { text: `$ ${CLOSING}`, y: 80, size: 40, alpha: fade(t, 12, 19.6) },
    { text: NAME, y: 1176, size: 46, alpha: t < 1.3 ? 1 : fade(t, 12, 30) },
  ],
  camera: (t) => ({
    yaw: 0.4 * Math.sin((t / 20) * TAU), tilt: 0.4, y: -0.06, zoom: 0.95,
  }),
};
