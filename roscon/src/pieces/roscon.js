import { ball, blend, mix, random, sheet } from '../shapes.js';

// Change these lines and the cake is yours.
const PICK = 'const trozo = Math.floor(random() * 8)';
const CLOSING = 'if (trozo === haba) pagas()';
const WISH = '¿Quién tiene el haba?';
const CUT = 11.8; // the second when the slice comes out

const CRUST = [150, 74, 26];
const BREAD = [240, 164, 78];
const CREAM = [255, 246, 224];
const SUGAR = [255, 255, 255];
const RED = [240, 44, 70];
const GREEN = [64, 200, 110];
const ORANGE = [255, 150, 40];
const GOLD = [255, 210, 90];
const BEAN = [190, 120, 60];
const TAU = Math.PI * 2;
const SLICES = 8;
const RING = 0.7;
const THICK = 0.3;

// Nobody knows which slice has the bean: random() decides.
const LUCKY = Math.floor(random(6)() * SLICES);
const MIDDLE = ((LUCKY + 0.5) / SLICES) * TAU;

// A point of the ring: angle around it, angle around the dough, size.
const dough = (a, b, k = 1) => {
  const puff = 1 + 0.05 * Math.sin(a * 16) + 0.03 * Math.sin(a * 7);
  const r = RING + Math.cos(b) * THICK * k * puff;
  return [Math.sin(a) * r, Math.sin(b) * THICK * 0.82 * k * puff, Math.cos(a) * r];
};

const baked = (a, b) => {
  const up = Math.sin(b);
  if (Math.abs(up + 0.05) < 0.13) return CREAM;
  const grain = Math.sin(a * 431 + b * 97) * Math.sin(b * 311 - a * 53);
  if (up > 0.45 && grain > 0.62) return SUGAR;
  return blend(CRUST, BREAD, 0.45 + 0.4 * Math.sin(b * 3 + a * 8) * up);
};

// The dough from slice `from`, `many` slices long, with both cuts.
function bread(from, many, count) {
  const angle = (u) => ((from + u * many) / SLICES) * TAU;
  const cut = (u) => sheet({
    at: (v, k) => dough(angle(u), v * TAU, Math.sqrt(k)), count: 2600,
    paint: (v, k) => {
      const inside = Math.abs(Math.sin(v * TAU) * Math.sqrt(k) + 0.05);
      return inside < 0.2 ? CREAM : blend(BREAD, CREAM, 0.35);
    },
  });
  return [
    ...sheet({
      at: (u, v) => dough(angle(u), v * TAU), count,
      paint: (u, v) => baked(angle(u), v * TAU),
    }),
    ...cut(0.004), ...cut(0.996),
  ];
}

function cake() {
  return bread(LUCKY + 1, SLICES - 1, 62000);
}

function slice() {
  return [...bread(LUCKY, 1, 10000), ...sweet(LUCKY)];
}

// Candied fruit: one big piece per slice and two small ones.
function sweet(i) {
  const a = ((i + 0.5) / SLICES) * TAU;
  const colors = [RED, GREEN, ORANGE];
  return [[0, 1.45, 0.085], [-0.2, 1.05, 0.05], [0.2, 1.95, 0.05]].flatMap(
    ([turn, b, size], k) => ball({
      at: dough(a + turn, b, 1.06), size: [size, size * 0.6, size],
      count: k ? 900 : 2200,
      paint: (x, y) => blend(colors[(i + k) % 3], SUGAR, Math.max(0, y) * 0.35),
    }));
}

function fruit() {
  return Array.from({ length: SLICES - 1 })
    .flatMap((_, i) => sweet((LUCKY + 1 + i) % SLICES));
}

// The paper crown stands in the hole.
function crown() {
  return sheet({
    count: 17000,
    at: (u, v) => {
      const spike = Math.abs(((u * 8) % 1) * 2 - 1);
      const y = -0.2 + v * (0.42 + 0.3 * spike);
      const r = 0.27 + v * 0.07;
      return [Math.sin(u * TAU) * r, y, Math.cos(u * TAU) * r];
    },
    paint: (u, v) => {
      const gem = Math.hypot(((u * 8) % 1) - 0.5, (v - 0.35) * 2.4) < 0.24;
      if (gem) return Math.floor(u * 8) % 2 ? RED : GREEN;
      return v < 0.1 ? CREAM : GOLD;
    },
  });
}

function bean() {
  const at = [Math.sin(MIDDLE) * RING, -0.1, Math.cos(MIDDLE) * RING];
  const turn = [0, MIDDLE, 0];
  return ball({
    at, turn, size: [0.13, 0.09, 0.08], count: 5000,
    paint: (x, y, z) => (Math.abs(x) < 0.12 && z > 0 ? CRUST : BEAN),
  });
}

// The lucky slice goes up and out, and comes back before the end.
const ease = (k) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};
const serve = (t) => {
  const k = ease((t - CUT) / 1.6) * ease((19.7 - t) / 1.2);
  const [x, z] = [Math.sin(MIDDLE) * -0.45 * k, Math.cos(MIDDLE) * -0.45 * k];
  return (p) => [p[0] + x, p[1] + 0.95 * k, p[2] + z];
};

// Sugar falls like snow; the bean shines when the slice is out.
function sugar(t) {
  const rng = random(12);
  const out = Array.from({ length: 110 }, () => {
    const age = (t / 10 + rng()) % 1;
    const p = [rng() * 2.4 - 1.2, 1.5 - age * 2.4, rng() * 1.6 - 0.8];
    return { p, color: SUGAR, glow: 0.35 + rng() * 0.4 };
  });
  const lit = ease((t - CUT - 0.8) / 0.8) * ease((19 - t) / 0.8);
  if (lit < 0.05) return out;
  for (let i = 0; i < 90; i += 1) {
    const [a, r] = [(i / 90) * TAU, 0.17 + 0.05 * Math.sin(t * 6 + i * 0.84)];
    const [side, y] = [Math.cos(a) * r, -0.08 + Math.sin(a) * r];
    const p = [
      Math.sin(MIDDLE) * (RING + 0.16) + Math.cos(MIDDLE) * side, y,
      Math.cos(MIDDLE) * (RING + 0.16) - Math.sin(MIDDLE) * side,
    ];
    out.push({ p, color: GOLD, glow: lit });
  }
  return out;
}

const around = (p) => (Math.atan2(p[0], p[2]) + Math.PI) / TAU;
const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'roscon.js', seconds: 20, seed: 6, burst: 1.3,
  parts: [
    { make: bean, at: 2.4, seconds: 1 },
    { make: cake, at: 3.4, seconds: 2.6, order: around },
    { make: slice, at: 6, seconds: 1, move: serve },
    { make: fruit, at: 7.2, order: around, then: 'sweet' },
    { make: crown, at: 9 },
  ],
  after: [{ at: CUT, fn: 'serve' }],
  live: sugar,
  texts: (t) => [
    { text: PICK, y: 66, size: 40, alpha: fade(t, 2.6, CUT) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, CUT + 1, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, CUT, 30) },
  ],
  camera: (t) => ({
    yaw: -MIDDLE + 0.4 * Math.sin((t / 20) * TAU), tilt: 0.62, y: 0.2,
    zoom: mix(0.92, 0.98, 0.5 - 0.5 * Math.cos((t / 20) * TAU)),
  }),
};
