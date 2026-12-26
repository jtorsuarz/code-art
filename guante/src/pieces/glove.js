import {
  ball, blend, mix, random, rotate, sheet, smooth, tube,
} from '../shapes.js';

// Change these lines and the glove is yours.
const TRY = 'try { desplegar() }';
const CATCH = 'catch (bug) { golpear(bug) }';
const WISH = 'Todo bug tiene su catch';
const HITS = [10.8, 13.6, 16.4]; // the seconds of every punch

const RED = [240, 44, 62];
const WINE = [140, 16, 52];
const PINK = [255, 130, 130];
const WHITE = [250, 248, 255];
const GREY = [170, 176, 206];
const LIME = [150, 230, 70];
const MOSS = [48, 120, 62];
const INK = [30, 30, 54];
const GOLD = [255, 214, 90];
const TAU = Math.PI * 2;
const NAVY = [44, 60, 150];
const BLUE = [84, 130, 236];
const BUG = [0.86, -0.17, 0.1];
const MAT = -0.5;

// The boxing ring: a mat, two posts and three ropes.
function ring() {
  const mat = sheet({
    at: (u, v) => [mix(-1.15, 1.15, u), MAT, mix(-0.9, 0.95, v)], count: 30000,
    paint: (u, v) => {
      const edge = Math.min(u, 1 - u, v, 1 - v) < 0.05;
      return edge ? WHITE : blend(NAVY, BLUE, 0.3 + v * 0.5);
    },
  });
  const posts = [-1.08, 1.08].flatMap((x) => tube({
    path: (v) => [x, mix(MAT, 0.98, v), -0.85], radius: () => 0.055, count: 3600,
    paint: (v) => (v > 0.9 ? GOLD : GREY),
  }));
  const ropes = [WHITE, RED, WHITE].flatMap((color, i) => tube({
    path: (v) => [
      mix(-1.08, 1.08, v), 0.1 + i * 0.36 - 0.05 * Math.sin(v * 3.14), -0.82,
    ],
    radius: () => 0.026, count: 4000, paint: () => color,
  }));
  return [...mat, ...posts, ...ropes];
}

// Leather shines on top and has a dark seam.
const leather = (seam) => (x, y, z) => {
  if (Math.abs(seam(x, y, z)) < 0.03) return WINE;
  return blend(RED, PINK, Math.max(0, y - 0.72) * 2);
};

function fist() {
  const palm = ball({
    at: [-0.24, 0.02, 0], size: [0.52, 0.45, 0.42], count: 26000,
    paint: leather((x, y) => y + 0.35 - x * 0.2),
    warp: (x, y, z) => [x > 0 ? x * 0.95 : x, y * (1 + 0.1 * x), z],
  });
  const fingers = ball({
    at: [-0.02, -0.12, 0.06], size: [0.36, 0.33, 0.42], count: 14000,
    paint: leather((x, y) => x + 0.5 * y + 0.3),
  });
  return [...palm, ...fingers];
}

function thumb() {
  return ball({
    at: [-0.22, 0.12, 0.42], size: [0.34, 0.15, 0.15], turn: [0, 0.12, -0.16],
    count: 7000, paint: leather((x, y) => y + 0.2),
  });
}

function cuff() {
  const along = (from, to) => (v) => [mix(from, to, v), 0.02, 0];
  const sleeve = tube({
    path: along(-1.16, -0.64), radius: (v) => 0.36 - 0.07 * Math.sin(v * 2.6),
    count: 17000,
    paint: (v) => (v > 0.36 && v < 0.62 ? RED : blend(GREY, WHITE, 0.4 + v)),
  });
  const mouth = sheet({
    at: (u, v) => {
      const [r, a] = [Math.sqrt(v) * 0.35, u * TAU];
      return [-1.15, 0.02 + Math.sin(a) * r, Math.cos(a) * r];
    },
    count: 3000, paint: () => INK,
  });
  return [...sleeve, ...mouth];
}

function bug() {
  const [x, y, z] = BUG;
  const at = (a, b, c) => [x + a, y + b, z + c];
  const blob = (p, s, count, paint) =>
    ball({ at: p, size: [s, s, s], count, paint });
  const shell = ball({
    at: at(0.04, 0, 0), size: [0.25, 0.2, 0.22], count: 7000,
    paint: (a, b, c) => {
      const dot = Math.sin(a * 9 + 1) * Math.sin(c * 9 + b * 5) > 0.55;
      return b < -0.35 || dot ? MOSS : LIME;
    },
  });
  const legs = [-1, 0, 1].flatMap((n) => [-1, 1].flatMap((s) => tube({
    path: (v) => at(
      0.04 + n * (0.1 + v * 0.07), -0.12 - 0.17 * v + 0.05 * Math.sin(v * 3.1),
      s * (0.14 + v * 0.12),
    ),
    radius: () => 0.018, count: 500, paint: () => MOSS,
  })));
  const horns = [-1, 1].flatMap((s) => tube({
    path: (v) => at(-0.2 - v * 0.1, 0.12 + v * 0.2, s * (0.06 + v * 0.06)),
    radius: () => 0.015, count: 500, paint: () => MOSS,
  }));
  const eyes = [-1, 1].flatMap((s) => [
    ...blob(at(-0.24, 0.1, s * 0.09 + 0.03), 0.07, 900, () => WHITE),
    ...blob(at(-0.29, 0.1, s * 0.09 + 0.05), 0.036, 400, () => INK),
  ]);
  return [
    ...shell, ...legs, ...horns, ...eyes,
    ...blob(at(-0.18, 0.02, 0), 0.13, 2600, () => LIME),
  ];
}

const since = (t) => t - (HITS.filter((at) => at <= t).at(-1) ?? 99);

// Back a little, forward fast, and home again.
const punch = (t) => {
  const reach = HITS.reduce((sum, at) => sum
    - 0.16 * (smooth(at - 0.7, at - 0.2, t) - smooth(at - 0.2, at, t))
    + 0.3 * (smooth(at - 0.2, at, t) - smooth(at + 0.15, at + 0.8, t)), 0);
  return ([x, y, z]) => [x + reach, y, z];
};

// The bug flies away and comes back: bugs always do.
const fly = (t) => {
  const age = since(t);
  if (age < 0 || age > 2.2) return (p) => p;
  const away = age < 1.1 ? age / 1.1 : 1 - smooth(1.3, 2.2, age);
  const high = age < 1.1 ? Math.sin(age * 2.5) * 0.8 : 0;
  const turn = age < 1.1 ? [0, 0, -age * 7] : [0, 0, 0];
  return (p) => {
    const q = rotate(p.map((v, k) => v - BUG[k]), turn);
    return [q[0] + BUG[0] + away * 1.5, q[1] + BUG[1] + high, q[2] + BUG[2]];
  };
};

// Stars at every hit.
function stars(t) {
  const age = since(t) / 0.9;
  if (age < 0 || age > 1) return [];
  const rng = random(28);
  return Array.from({ length: 16 }).flatMap((_, n) => {
    const [a, far] = [(n / 16) * TAU, 0.25 + age * (0.4 + rng() * 0.5)];
    return Array.from({ length: 60 }, (_x, i) => {
      const r = far + (i / 60) * 0.16 * (1 - age);
      const p = [0.56 + Math.cos(a) * r, Math.sin(a) * r - 0.05, 0.5];
      return { p, color: n % 2 ? GOLD : WHITE, glow: 1 - age * 0.7 };
    });
  });
}

const right = ([x]) => (x + 1.2) / 2.4;
const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'glove.js', seconds: 20, seed: 28, burst: 1.3,
  parts: [
    { make: ring, at: 2.4 },
    { make: cuff, at: 3.8, order: right, move: punch },
    {
      make: fist, at: 5, seconds: 1.8, order: right, move: punch,
      then: 'leather',
    },
    { make: thumb, at: 6.8, move: punch },
    { make: bug, at: 7.8, seconds: 1.6, move: fly },
  ],
  after: [
    { at: 9.6, fn: 'punch' }, { at: 13.4, fn: 'fly' }, { at: 16.2, fn: 'stars' },
  ],
  live: stars,
  texts: (t) => [
    { text: TRY, y: 66, size: 40, alpha: fade(t, 2.6, 9.8) },
    { text: CATCH, y: 66, size: 40, alpha: fade(t, 10.2, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 11, 30) },
  ],
  camera: (t) => ({
    yaw: -0.12 + 0.2 * Math.sin((t / 20) * TAU), tilt: 0.26, y: 0.08, zoom: 0.94,
  }),
};
