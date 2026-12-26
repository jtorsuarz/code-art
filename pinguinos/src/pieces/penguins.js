import { ball, blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the penguins are yours.
const LOOP = 'pinguinos.forEach(saltar)';
const CLOSING = 'pinguinos.length === 5';
const WISH = 'Aquí nadie se salta la cola';
const GAP = 0.54; // the room each one has
const COUNT = 5;

const INK = [48, 58, 96];
const SHADE = [84, 104, 160];
const WHITE = [246, 250, 255];
const GOLD = [255, 196, 64];
const ORANGE = [255, 136, 48];
const GREY = [168, 180, 208];
const NIGHT = [16, 18, 34];
const ICE = [150, 206, 250];
const BLUE = [84, 128, 214];
const SUN = [255, 176, 96];
const ROSE = [255, 118, 128];
const TAU = Math.PI * 2;
const FLOOR = -0.72;

// The last of the queue is still a chick.
const chick = (i) => i === COUNT - 1;

function penguin(i) {
  const k = chick(i) ? 0.66 : 1;
  const [coat, soft] = chick(i) ? [GREY, WHITE] : [INK, SHADE];
  const [x0, z0] = [(i - 2) * GAP, 0.3 - Math.abs(i - 2) * 0.12];
  const blob = ([x, y, z], size, count, paint, turn) => ball({
    at: [x0 + x * k, FLOOR + y * k, z0 + z * k], size: size.map((s) => s * k),
    count, paint, turn,
  });
  const back = (y) => blend(coat, soft, 0.2 + y * 0.2);
  const belly = (x, y, z) => (z > 0.3 && Math.abs(x) < 0.72 ? WHITE : back(y));
  const cheek = (x, y, z) => {
    if (chick(i)) return z > 0.4 && y < 0.5 ? WHITE : INK;
    return z > -0.1 && Math.abs(x) > 0.62 && y < 0.3 ? GOLD : back(y);
  };
  const sides = [-1, 1].flatMap((s) => [
    ...blob([s * 0.225, 0.42, 0], [0.04, 0.25, 0.1], 2600, (x, y) => back(y),
      [0, 0, s * 0.2]),
    ...blob([s * 0.09, 0.025, 0.1], [0.075, 0.03, 0.12], 1100, () => ORANGE),
    ...blob([s * 0.06, 0.88, 0.128], [0.02, 0.024, 0.02], 260, () => WHITE),
    ...blob([s * 0.06, 0.88, 0.142], [0.013, 0.016, 0.014], 200, () => NIGHT),
  ]);
  return [
    ...blob([0, 0.38, 0], [0.22, 0.37, 0.19], 11000, belly),
    ...blob([0, 0.84, 0], [0.145, 0.15, 0.145], 6000, cheek),
    ...tube({
      path: (v) => [x0, FLOOR + (0.83 - v * 0.03) * k, z0 + (0.13 + v * 0.12) * k],
      radius: (v) => 0.03 * k * (1 - v) + 0.003, count: 900, paint: () => ORANGE,
    }), ...sides,
  ];
}

function colony() {
  return Array.from({ length: COUNT }).flatMap((_, i) => penguin(i));
}

// forEach calls the jump once for each one, in order.
const jump = (t) => {
  const height = Array.from({ length: COUNT }, (_, i) => {
    const age = ((t - 9 - i * 0.42) % 2.75) / 0.62;
    const awake = t > 9 && t < 19.6 && t - 9 - i * 0.42 > 0;
    return awake && age < 1 ? 4 * age * (1 - age) * 0.42 : 0;
  });
  return ([x, y, z]) => {
    const i = Math.max(0, Math.min(COUNT - 1, Math.round(x / GAP) + 2));
    return [x, y + height[i], z];
  };
};

function floe() {
  const top = sheet({
    at: (u, v) => {
      const [r, a] = [Math.sqrt(v), u * TAU];
      return [Math.sin(a) * r * 1.42, FLOOR - 0.01, Math.cos(a) * r * 0.8];
    },
    count: 24000, paint: (u, v) => blend(WHITE, ICE, 0.2 + v * 0.4),
  });
  const edge = sheet({
    at: (u, v) => {
      const a = u * TAU;
      const r = 1 - v * 0.12 + 0.02 * Math.sin(a * 19);
      return [Math.sin(a) * r * 1.42, FLOOR - v * 0.2, Math.cos(a) * r * 0.8];
    },
    count: 14000, paint: (u, v) => blend(ICE, BLUE, v),
  });
  return [...top, ...edge];
}

function hills() {
  const peak = (x, seed) => 0.34 * Math.abs(Math.sin(x * 1.7 + seed))
    + 0.16 * Math.abs(Math.sin(x * 4.6 + seed * 2));
  return sheet({
    at: (u, v) => {
      const x = mix(-2, 2, u);
      return [x, FLOOR - 0.05 + v * (0.34 + peak(x, 2)), -1.1];
    },
    count: 30000,
    paint: (u, v) => blend(BLUE, v > 0.75 ? ROSE : ICE, v * 0.8),
  });
}

function sun() {
  return ball({
    at: [0.35, 0.46, -1.6], size: [0.62, 0.62, 0.1], count: 24000,
    paint: (x, y) => blend(ROSE, SUN, 0.5 + y * 0.6),
  }).map((q) => ({ ...q, glow: 0.8 }));
}

function snow(t) {
  const rng = random(43);
  return Array.from({ length: 170 }, (_, i) => {
    const [x, start, z] = [rng() * 3.4 - 1.7, rng(), rng() * 2 - 1];
    const age = (start + (t / 20) * (2 + (i % 3))) % 1;
    const p = [x + 0.08 * Math.sin(age * 8 + i), 1.5 - age * 2.6, z];
    return { p, color: WHITE, glow: 0.8 };
  });
}

const queue = ([x]) => (x + 1.4) / 2.8;
const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'penguins.js', seconds: 20, seed: 20, burst: 1.3,
  parts: [
    { make: sun, at: 2.4 },
    { make: hills, at: 3.2 },
    { make: floe, at: 4.2 },
    {
      make: colony, at: 5.2, seconds: 3.4, order: queue, move: jump,
      then: 'penguin',
    },
  ],
  after: [{ at: 9, fn: 'jump' }, { at: 15, fn: 'chick' }, { at: 17, fn: 'jump' }],
  live: snow,
  texts: (t) => [
    { text: LOOP, y: 66, size: 40, alpha: fade(t, 2.6, 14.4) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 14.8, 19.6) },
    { text: WISH, y: 1190, size: 40, alpha: t < 1.3 ? 1 : fade(t, 11.6, 30) },
  ],
  camera: (t) => ({
    yaw: 0.2 * Math.sin((t / 20) * TAU), tilt: 0.12, y: -0.04, zoom: 0.78,
  }),
};
