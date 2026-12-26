import { ball, blend, mix, random, smooth, tube } from '../shapes.js';

// Change these lines and the wolf is yours.
const WAVE = 'aullido = Math.sin(TAU * 440 * t)';
const CLOSING = 'equipo.avisar(aullido)';
const WISH = 'Yo, si se cae producción';
const HOWL = 9.4; // the second of the first howl

const GREY = [128, 142, 178];
const DEEP = [66, 76, 116];
const PALE = [222, 232, 250];
const NIGHT = [24, 26, 44];
const MOON = [255, 240, 200];
const CRATER = [206, 184, 150];
const ROCK = [104, 100, 134];
const MOSS = [70, 122, 112];
const SOUND = [110, 224, 255];
const TAU = Math.PI * 2;
const MOUTH = [0.63, 0.86, 0];

// Tufts, not stripes: two waves that cross.
const fur = (a, b, k) =>
  blend(DEEP, GREY, k + 0.3 * Math.sin(a * 70) * Math.sin(b * 44 + a * 19));

const limb = (points, thick, count, paint) => tube({
  path: (v) => {
    const k = Math.min(points.length - 1.001, v * (points.length - 1));
    const [i, f] = [Math.floor(k), k % 1];
    return points[i].map((a, j) => mix(a, points[i + 1][j], f * f * (3 - 2 * f)));
  },
  radius: (v) => mix(thick[0], thick[1], v), count, paint,
});

function body() {
  const back = limb([[-0.36, -0.72, 0], [-0.16, -0.3, 0], [0.1, 0.12, 0]],
    [0.3, 0.28], 16000, (v, u) => fur(v, u, 0.5));
  const chest = ball({
    at: [0.14, -0.14, 0], size: [0.25, 0.4, 0.25], turn: [0, 0, -0.2],
    count: 10000, paint: (x, y) => (x > 0.3 ? PALE : fur(x, y, 0.6)),
  });
  const hips = [-1, 1].flatMap((s) => ball({
    at: [-0.3, -0.68, s * 0.16], size: [0.29, 0.29, 0.16], count: 7000,
    paint: (x, y) => fur(x, y, 0.55),
  }));
  return [...back, ...chest, ...hips];
}

function legs() {
  return [-1, 1].flatMap((s) => [
    ...limb(
      [[0.14, -0.3, s * 0.12], [0.2, -0.66, s * 0.12], [0.2, -0.98, s * 0.12]],
      [0.11, 0.066], 5000, (v) => blend(GREY, PALE, v),
    ),
    ...ball({
      at: [0.25, -0.98, s * 0.12], size: [0.11, 0.05, 0.07], count: 1500,
      paint: () => PALE,
    }),
    ...ball({
      at: [-0.1, -0.97, s * 0.2], size: [0.2, 0.06, 0.08], count: 2000,
      paint: () => PALE,
    }),
  ]);
}

// The head looks up, with the mouth open to the sky.
function head() {
  const neck = limb([[0.04, 0.02, 0], [0.13, 0.28, 0], [0.24, 0.5, 0]],
    [0.28, 0.19], 11000, (v, u) => fur(v, u, 0.6));
  const skull = ball({
    at: [0.27, 0.54, 0], size: [0.19, 0.18, 0.17], count: 7000,
    paint: (x, y) => fur(x, y, 0.65),
  });
  const snout = limb([[0.32, 0.6, 0], [0.44, 0.76, 0], [0.56, 0.94, 0]],
    [0.125, 0.055], 5000, (v, u) => (u > 0.5 ? PALE : fur(v, u, 0.7)));
  const jaw = limb([[0.38, 0.52, 0], [0.52, 0.64, 0], [0.64, 0.79, 0]],
    [0.075, 0.035], 3000, () => PALE);
  return [...neck, ...skull, ...snout, ...jaw, ...details()];
}

function details() {
  const ears = [-1, 1].flatMap((s) => tube({
    path: (v) => [0.17 - v * 0.2, 0.62 + v * 0.17, s * (0.1 + v * 0.03)],
    radius: (v) => 0.075 * (1 - v) + 0.003, count: 2200,
    paint: (v) => blend(GREY, DEEP, v),
  }));
  const dot = (at, size) => ball({ at, size, count: 700, paint: () => NIGHT });
  const eyes = [-1, 1].flatMap((s) =>
    dot([0.31, 0.65, s * 0.145], [0.05, 0.018, 0.02]));
  return [...ears, ...eyes, ...dot([0.57, 0.96, 0], [0.05, 0.045, 0.045])];
}

function tail() {
  return tube({
    path: (v) => [
      -0.5 - v * 0.55, -0.88 + 0.16 * v * v, 0.1 + 0.12 * Math.sin(v * 3),
    ],
    radius: (v) => 0.12 * Math.sin(Math.PI * (0.16 + v * 0.8)) ** 0.7, count: 8000,
    paint: (v, u) => (v > 0.76 ? PALE : fur(v, u, 0.5)),
  });
}

function moon() {
  const holes = [
    [-0.4, 0.3, 0.2], [0.24, 0.5, 0.14], [0.1, -0.3, 0.26], [-0.6, -0.3, 0.14],
  ];
  return ball({
    at: [-0.3, 0.5, -1.3], size: [0.98, 0.98, 0.3], count: 44000,
    paint: (x, y) => (holes.some(([a, b, r]) => Math.hypot(x - a, y - b) < r)
      ? CRATER : MOON),
  }).map((q) => ({ ...q, glow: q.color === MOON ? 0.8 : 0.6 }));
}

function rock() {
  const bump = (x, y, z) =>
    1 + 0.07 * Math.sin(x * 9 + z * 5) + 0.05 * Math.sin(z * 13);
  return ball({
    at: [-0.12, -1.2, 0], size: [1.12, 0.2, 0.6], count: 26000,
    warp: (x, y, z) => [x, y, z].map((v) => v * bump(x, y, z)),
    paint: (x, y, z) => (Math.sin(x * 17) * Math.cos(z * 11) > 0.45 && y > 0.4
      ? MOSS : blend(NIGHT, ROCK, 0.75 + 0.25 * y)),
  });
}

// Three howls. Each one leaves the mouth as a train of waves.
function howl(t) {
  const out = stars(t);
  const starts = t < 1.3 ? [-1.2] : [HOWL, HOWL + 3.2, HOWL + 6.4];
  for (const start of starts) {
    for (let ring = 0; ring < 6; ring += 1) {
      const age = (t - start - ring * 0.24) / 1.9;
      if (age <= 0 || age >= 1) continue;
      for (let i = 0; i < 150; i += 1) {
        const a = mix(-0.35, 1.75, i / 149);
        const r = 0.08 + age * 0.52 + 0.012 * Math.sin(i * 0.9);
        const p = [MOUTH[0] + Math.cos(a) * r, MOUTH[1] + Math.sin(a) * r, 0.1];
        const glow = smooth(0, 0.1, age) * (1 - age);
        if (glow > 0.12) out.push({ p, color: SOUND, glow });
      }
    }
  }
  return out;
}

function stars(t) {
  const rng = random(25);
  return Array.from({ length: 140 }, (_, i) => {
    const p = [rng() * 4.6 - 2.3, rng() * 3 - 1.3, -2];
    const blink = Math.sin((t / 20) * TAU * 4 + i);
    return { p, color: PALE, glow: 0.42 + 0.36 * blink };
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'wolf.js', seconds: 20, seed: 17, burst: 1.3,
  parts: [
    { make: moon, at: 2.4, seconds: 1.8 },
    { make: rock, at: 3.8 },
    { make: body, at: 5, then: 'limb' },
    { make: legs, at: 6.2 },
    { make: tail, at: 7 },
    { make: head, at: 7.8, then: 'details' },
  ],
  after: [{ at: HOWL, fn: 'howl' }],
  live: howl,
  texts: (t) => [
    { text: WAVE, y: 66, size: 40, alpha: fade(t, 2.6, 12.4) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 12.8, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 11, 30) },
  ],
  camera: (t) => ({
    yaw: 0.24 * Math.sin((t / 20) * TAU), tilt: 0.06, y: -0.1, zoom: 0.84,
  }),
};
