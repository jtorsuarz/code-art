import { ball, blend, mix, random, sheet, smooth, tube } from '../shapes.js';

// Change these lines and the fox is yours.
const RULE = 'if (nieva) pelo = BLANCO';
const CLOSING = '$ git stash push zorro';
const WISH = 'Aquí no hay ningún zorro';
const WINTER = 10; // the second when the coat changes

const FUR = [176, 112, 72];
const EARTH = [112, 74, 62];
const SAND = [236, 196, 150];
const WHITE = [244, 250, 255];
const BLUE = [150, 190, 244];
const NIGHT = [40, 44, 66];
const AMBER = [255, 190, 60];
const ROSE = [255, 150, 160];
const TAU = Math.PI * 2;
const FLOOR = -1.02;

const SUMMER = [EARTH, FUR, SAND];
const SNOWY = [BLUE, WHITE, WHITE];

// A sitting fox. The same function dresses it twice: puff is how thick the fur is.
function dress([dark, mid, pale], puff) {
  const coat = (at, size, count, paint) => ball({
    at, size: size.map((s) => s + puff), count, paint,
  });
  const back = (x, y) => blend(dark, mid, 0.5 + y * 0.5);
  const chest = (x, y, z) => (z > 0.55 && Math.abs(x) < 0.5 ? pale : back(x, y));
  const legs = [-1, 1].flatMap((s) => [
    ...coat([s * 0.17, -0.62, 0.3], [0.095, 0.4, 0.1], 5000, back),
    ...coat([s * 0.18, -0.96, 0.38], [0.11, 0.07, 0.15], 2600, () => pale),
    ...coat([s * 0.36, -0.76, 0], [0.2, 0.28, 0.3], 6000, back),
  ]);
  return [
    ...coat([0, -0.46, -0.02], [0.4, 0.56, 0.4], 17000, chest),
    ...coat([0, -0.1, 0.14], [0.29, 0.3, 0.27], 9000, chest), ...legs,
    ...head(dark, mid, pale, puff), ...tail(dark, mid, pale, puff),
  ];
}

function head(dark, mid, pale, puff) {
  const top = blend(dark, mid, 0.7);
  const mask = (x, y) => (y < -0.1 || Math.abs(x) > 0.72 ? pale : top);
  const ears = [-1, 1].flatMap((s) => tube({
    path: (v) => [s * (0.21 + v * 0.07), 0.56 + v * 0.3, 0.1],
    radius: (v) => (0.125 + puff) * Math.sqrt(1 - v * 0.98), count: 4200,
    paint: (v, u) => (u > 0.1 && u < 0.4 && v < 0.7 ? ROSE : mid),
  }));
  const size = (k) => k + puff;
  return [
    ...ball({
      at: [0, 0.38, 0.18], size: [size(0.37), size(0.3), size(0.3)],
      count: 15000, paint: mask,
    }),
    ...ball({
      at: [0, 0.28, 0.46], size: [size(0.145), size(0.115), size(0.2)],
      count: 6000, paint: (x, y) => (y > 0.35 ? mid : pale),
    }), ...ears,
  ];
}

// The tail goes around the legs, thick as a pillow.
function tail(dark, mid, pale, puff) {
  return tube({
    path: (v) => {
      const a = mix(2.5, -0.35, v);
      return [Math.sin(a) * 0.62, -0.84 + v * 0.08, Math.cos(a) * 0.56];
    },
    radius: (v) => (0.17 + puff) * Math.sin(Math.PI * (0.1 + v * 0.86)) ** 0.6,
    count: 15000, paint: (v) => (v > 0.76 ? pale : blend(dark, mid, v)),
  });
}

function summer() {
  return dress(SUMMER, 0);
}

function winter() {
  return dress(SNOWY, 0.035);
}

function face() {
  const dot = (at, size, color, count) => ball({
    at, size: [size, size, size * 0.7], count, paint: () => color,
  });
  const eyes = [-1, 1].flatMap((s) => [
    ...dot([s * 0.155, 0.43, 0.482], 0.062, AMBER, 1500),
    ...dot([s * 0.15, 0.43, 0.522], 0.034, NIGHT, 700),
  ]);
  return [...eyes, ...dot([0, 0.325, 0.695], 0.055, NIGHT, 1400)];
}

function ground() {
  const drift = (x, z) => 0.05 * Math.sin(x * 3 + 1) + 0.04 * Math.cos(z * 4)
    + 0.34 * smooth(0.5, 1.1, Math.hypot(x, z)) * smooth(0.3, -0.9, z);
  return sheet({
    at: (u, v) => {
      const [r, a] = [Math.sqrt(v) * 1.02, u * TAU];
      const [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
      return [x, FLOOR + drift(x, z), z];
    },
    count: 30000, paint: (u, v) => blend(WHITE, BLUE, 0.15 + v * 0.5),
  });
}

// It starts to snow, and the snow gives the order.
function snow(t) {
  const rng = random(13);
  const hard = t < 1.3 ? 1 : smooth(WINTER - 2, WINTER + 1, t);
  return Array.from({ length: 260 }, (_, i) => {
    const [x, start, z] = [rng() * 3 - 1.5, rng(), rng() * 2 - 1];
    const age = (start + (t / 20) * (3 + (i % 4))) % 1;
    const p = [x + Math.sin(age * 7 + i) * 0.1 - age * 0.2, 1.5 - age * 2.6, z];
    return { p, color: WHITE, glow: i < 260 * hard ? 0.85 : 0 };
  }).filter((q) => q.glow);
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'fox.js', seconds: 20, seed: 13, burst: 1.3,
  parts: [
    { make: ground, at: 2.4 },
    { make: summer, at: 3.6, seconds: 2.6, then: 'dress' },
    { make: face, at: 6.8 },
    { make: winter, at: WINTER, seconds: 3.4, then: 'dress' },
  ],
  after: [{ at: 8, fn: 'snow' }, { at: 14, fn: 'head' }, { at: 17, fn: 'tail' }],
  live: snow,
  texts: (t) => [
    { text: RULE, y: 66, size: 40, alpha: fade(t, 2.6, 13.4) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 13.8, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 12.6, 30) },
  ],
  camera: (t) => ({
    yaw: 0.25 + 0.4 * Math.sin((t / 20) * TAU), tilt: 0.14, y: -0.12, zoom: 0.88,
  }),
};
