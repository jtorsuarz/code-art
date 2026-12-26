import { ball, blend, mix, random, rotate, sheet, smooth } from '../shapes.js';

// Change these lines and the whale is yours.
const CURVE = 'salto = bezier(p0, p1, p2, p3)';
const CLOSING = 'ballena.en(salto, t)';
const WISH = 'Un salto hecho con 4 puntos';
const POINTS = [[-1.05, -1.5], [-0.62, 1.12], [0.62, 1.12], [1.05, -1.5]];

const BLUE = [62, 118, 206];
const NAVY = [30, 52, 128];
const BELLY = [232, 242, 255];
const GROOVE = [150, 178, 226];
const INK = [20, 24, 52];
const SEA = [36, 128, 190];
const DEEP = [20, 52, 130];
const FOAM = [220, 246, 255];
const GOLD = [255, 206, 96];
const TAU = Math.PI * 2;
const WATER = -0.62;
const HOLD = 0.42; // where on the curve it waits while it is drawn

// A cubic Bézier curve: four points and one number from 0 to 1.
const bezier = (k) => [0, 1].map((axis) => {
  const [a, b, c, d] = POINTS.map((p) => p[axis]);
  const m = 1 - k;
  return m ** 3 * a + 3 * m * m * k * b + 3 * m * k * k * c + k ** 3 * d;
});

// The body gets thin towards the tail, and the tail goes up.
const taper = (x) => (x > 0 ? 1 : (1 + x * 0.86) ** 0.9);
const lift = (x) => (x < 0 ? 0.16 * x * x : 0);

function body() {
  return ball({
    at: [0, 0, 0], size: [0.72, 0.29, 0.29], count: 34000,
    warp: (x, y, z) => [x, y * taper(x) + lift(x) / 0.29, z * taper(x)],
    paint: (x, y, z) => {
      const line = -0.12 - 0.25 * Math.max(0, -x);
      if (y > line) return blend(NAVY, BLUE, 0.5 + 0.5 * Math.sin(x * 5 + z * 4));
      return x > -0.35 && Math.sin(z * 26) > 0.45 ? GROOVE : BELLY;
    },
  });
}

function fins() {
  const flipper = (s) => sheet({
    at: (u, v) => {
      const wide = 0.1 * Math.sin(Math.min(1, v * 1.1 + 0.18) * 3.0);
      return [
        0.2 - v * 0.26 + (u - 0.5) * 2 * wide, -0.12 - v * 0.2,
        s * (0.24 + v * 0.3),
      ];
    },
    count: 2600, paint: (u, v) => blend(NAVY, BLUE, v),
  });
  const fluke = (s) => sheet({
    at: (u, v) => {
      const back = -0.7 - v * 0.17 - u * 0.17 * (1 - v * 0.8);
      return [back, 0.17 + v * 0.05, s * v * 0.36];
    },
    count: 2600, paint: (u) => blend(BLUE, NAVY, u),
  });
  return [...flipper(1), ...flipper(-1), ...fluke(1), ...fluke(-1)];
}

function face() {
  const eyes = [-1, 1].flatMap((s) => [
    ...ball({
      at: [0.46, 0.0, s * 0.215], size: [0.065, 0.065, 0.045], count: 1200,
      paint: () => BELLY,
    }),
    ...ball({
      at: [0.475, 0.0, s * 0.25], size: [0.034, 0.036, 0.026], count: 400,
      paint: () => INK,
    }),
    ...ball({
      at: [0.487, 0.016, s * 0.276], size: [0.014, 0.014, 0.01], count: 200,
      paint: () => BELLY,
    }),
  ]);
  const mouth = [-1, 1].flatMap((s) => sheet({
    at: (u, v) => {
      const x = mix(0.34, 0.69, u);
      const r = 0.292 * Math.sqrt(1 - (x / 0.72) ** 2);
      return [x, -0.075 + 0.03 * u + v * 0.014, s * r];
    },
    count: 500, paint: () => INK,
  }));
  return [...eyes, ...mouth];
}

function ocean() {
  return sheet({
    at: (u, v) => {
      const [x, z] = [mix(-1.9, 1.9, u), mix(-1.2, 1.3, v)];
      return [x, WATER + 0.025 * Math.sin(x * 6 + z * 4), z];
    },
    count: 44000, glow: 0.68,
    paint: (u, v) => {
      const crest = Math.sin(u * 46 + Math.sin(v * 20) * 2.2) > 0.92;
      return crest ? FOAM : blend(DEEP, SEA, v);
    },
  });
}

// How far along the curve the whale is: a dive, a whole jump and a new one.
function along(t) {
  if (t < 10) return HOLD;
  if (t < 12.4) return mix(HOLD, 1, Math.min(1, (t - 10) / 1.6) ** 2);
  if (t < 15.6) return Math.min(1, (t - 12.4) / 2.6);
  return HOLD * (1 - (1 - Math.min(1, Math.max(0, t - 15.9) / 2)) ** 2);
}

// Every point follows the curve and looks where the curve goes.
const swim = (t) => {
  const k = along(t);
  const [x, y] = bezier(k);
  const [nx, ny] = bezier(k + 0.001);
  const turn = [0, 0, Math.atan2(ny - y, nx - x)];
  return (p) => {
    const q = rotate(p, turn);
    return [q[0] + x, Math.max(WATER - 0.06, q[1] + y), q[2]];
  };
};

// Water jumps where the whale goes in and out.
const SPLASHES = [[11.35, 0.82], [12.8, -0.82], [14.6, 0.82], [16.25, -0.82]];

function water(t) {
  const rng = random(37);
  const drops = SPLASHES.flatMap(([at, x]) => {
    const age = (t - at) / 1.2;
    if (age < 0 || age > 1) return [];
    return Array.from({ length: 620 }, () => {
      const [a, r, h] = [rng() * TAU, rng(), rng()];
      const wide = 0.08 + r * 0.6 * age;
      const y = WATER + (0.5 + h * 3) * (1 - r * 0.7) * age * (1 - age);
      const p = [x + Math.cos(a) * wide, y, Math.sin(a) * wide];
      return { p, color: h > 0.4 ? FOAM : SEA, glow: 1 - age * 0.6 };
    });
  });
  return [...drops, ...guide(t)];
}

// The curve and its two handles, in dots.
function guide(t) {
  const on = t < 1.3 ? 1 : smooth(9.2, 10, t);
  if (on < 0.05) return [];
  const dots = Array.from({ length: 90 }, (_, i) => bezier(i / 89));
  const [p0, p1, p2, p3] = POINTS;
  const arm = (a, b) => Array.from({ length: 34 }, (_, i) =>
    a.map((v, k) => mix(v, b[k], i / 33)));
  const knob = ([x, y]) => Array.from({ length: 160 }, (_, i) => {
    const r = 0.05 * Math.sqrt(i / 160);
    return [x + Math.cos(i * 2.4) * r, y + Math.sin(i * 2.4) * r];
  });
  const all = [...dots, ...arm(p0, p1), ...arm(p2, p3), ...knob(p1), ...knob(p2)];
  return all.filter(([, y]) => y > WATER + 0.02)
    .map(([x, y]) => ({ p: [x, y, -0.4], color: GOLD, glow: on }));
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'whale.js', seconds: 20, seed: 31, burst: 1.3,
  parts: [
    { make: ocean, at: 2.4 },
    { make: body, at: 3.8, seconds: 2.2, move: swim, then: 'taper' },
    { make: fins, at: 6.2, move: swim },
    { make: face, at: 7.6, move: swim },
  ],
  after: [
    { at: 9.2, fn: 'bezier' }, { at: 11.6, fn: 'swim' }, { at: 14.4, fn: 'water' },
    { at: 17, fn: 'guide' },
  ],
  live: water,
  texts: (t) => [
    { text: CURVE, y: 66, size: 40, alpha: fade(t, 2.6, 11.8) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 12.2, 19.6) },
    { text: WISH, y: 1190, size: 40, alpha: t < 1.3 ? 1 : fade(t, 10.4, 30) },
  ],
  camera: (t) => ({
    yaw: -0.22 + 0.14 * Math.sin((t / 20) * TAU), tilt: 0.2, y: 0.06, zoom: 0.92,
  }),
};
