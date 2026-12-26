import { ball, blend, mix, random, sheet, smooth, tube } from '../shapes.js';

// Change these lines and the snowman is yours.
const LOOP = 'while (sol) derretir()';
const CLOSING = '$ git revert verano';
const WISH = 'Yo, volviendo al trabajo';
const HOT = 9.6; // the second when it starts to melt
const COLD = 15; // the second when the snow comes back

const SNOW = [236, 246, 255];
const SHADE = [128, 176, 240];
const COAL = [70, 72, 96];
const CARROT = [255, 140, 44];
const TWIG = [170, 104, 58];
const HAT = [120, 92, 214];
const RIBBON = [255, 206, 92];
const SCARF = [255, 72, 104];
const TAU = Math.PI * 2;
const FLOOR = -1.12;

// Three balls: [height, radius].
const BALLS = [[-0.68, 0.56], [0.04, 0.41], [0.6, 0.31]];
const white = (x, y) => blend(SHADE, SNOW, 0.55 + y * 0.45);

function body() {
  return BALLS.flatMap(([y, r]) => ball({
    at: [0, y, 0], size: [r, r * 0.94, r], count: 26000 * r + 6000, paint: white,
  }));
}

// A point on the front of a ball: a = left or right, b = up or down.
const front = ([y, r], a, b) => [
  Math.sin(a) * Math.cos(b) * r,
  y + Math.sin(b) * r,
  Math.cos(a) * Math.cos(b) * r,
];

function face() {
  const stone = (at, size) => ball({
    at, size: [size, size, size], count: 900, paint: () => COAL,
  });
  const smile = [-2, -1, 0, 1, 2].map((i) =>
    front(BALLS[2], i * 0.2, -0.46 + i * i * 0.055));
  const buttons = [0.42, 0.02, -0.38].map((b) => front(BALLS[1], 0, b));
  const nose = tube({
    path: (v) => [v * 0.06, 0.58 - v * 0.04, 0.28 + v * 0.36],
    radius: (v) => 0.068 * (1 - v) + 0.006, count: 3500, paint: () => CARROT,
  });
  return [
    ...[-0.36, 0.36].flatMap((a) => stone(front(BALLS[2], a, 0.3), 0.05)),
    ...smile.flatMap((p) => stone(p, 0.028)),
    ...buttons.flatMap((p) => stone(p, 0.042)), ...nose,
  ];
}

function arms() {
  const twig = (from, to, r) => tube({
    path: (v) => from.map((a, k) => mix(a, to[k], v)),
    radius: (v) => r * (1.2 - v * 0.6), count: 1800, paint: () => TWIG,
  });
  return [-1, 1].flatMap((s) => {
    const hand = [s * 0.92, 0.44 + s * 0.12, 0.1];
    const fingers = [[0.16, 0.12], [0.18, -0.02], [0.03, 0.18]];
    return [
      ...twig([s * 0.36, 0.1, 0.05], hand, 0.028),
      ...fingers.flatMap(([x, y]) =>
        twig(hand, [hand[0] + s * x, hand[1] + y, 0.12], 0.018)),
    ];
  });
}

function clothes() {
  const ring = (r, y, u) => [Math.sin(u * TAU) * r, y, Math.cos(u * TAU) * r];
  const disc = (r, y, count) => sheet({
    at: (u, v) => ring(v * r, y, u), count, paint: () => HAT,
  });
  const band = (v) => (v < 0.24 ? RIBBON : HAT);
  const wool = (u) => (Math.sin(u * 90) > 0 ? SCARF : RIBBON);
  return [
    ...sheet({
      at: (u, v) => ring(0.24 - v * 0.02, 0.84 + v * 0.36, u),
      count: 9000, paint: (u, v) => band(v),
    }),
    ...disc(0.22, 1.2, 2500), ...disc(0.4, 0.84, 5000),
    ...tube({
      path: (v) => ring(0.31, 0.33, v), radius: () => 0.075,
      count: 9000, paint: wool,
    }),
    ...sheet({
      at: (u, v) => [0.12 + u * 0.15 + v * 0.05, 0.32 - v * 0.42, 0.4 + v * 0.03],
      count: 3500, paint: (u, v) => wool(v * 0.4),
    }),
  ];
}

function ground() {
  const dune = (x, z) => 0.03 * Math.sin(x * 4) + 0.03 * Math.cos(z * 5);
  return sheet({
    at: (u, v) => {
      const [r, a] = [Math.sqrt(v) * 0.98, u * TAU];
      const [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
      return [x, FLOOR + dune(x, z), z];
    },
    count: 22000, paint: (u, v) => blend(SNOW, SHADE, 0.3 + v * 0.6),
  });
}

// 0 = whole, 1 = a puddle with a hat.
const heat = (t) =>
  smooth(HOT, COLD - 0.6, t) * (1 - smooth(COLD + 0.4, 18.6, t));

// Everything sinks and spreads: nothing is redrawn, only moved.
const melt = (t) => {
  const k = heat(t);
  return ([x, y, z]) => {
    const wide = 1 + k * 0.55 * (1 - smooth(FLOOR, 0.9, y));
    return [x * wide, FLOOR + (y - FLOOR) * (1 - k * 0.66), z * wide];
  };
};

// Warm drops while it melts, snow the rest of the time.
function weather(t) {
  const rng = random(7);
  const k = heat(t);
  const sunny = t > HOT && t < COLD;
  return Array.from({ length: 190 }, (_, i) => {
    const [x, start, z] = [rng() * 2.8 - 1.4, rng(), rng() * 1.6 - 0.8];
    const age = (start + (t / 20) * (3 + (i % 3))) % 1;
    const p = [x + Math.sin(age * 9 + i) * 0.06, 1.35 - age * 2.5, z];
    if (!sunny) return { p, color: SNOW, glow: 0.8 };
    const drop = [x * 0.42, mix(0.7, FLOOR, age ** 2) * (1 - k * 0.3), 0.5];
    return { p: drop, color: SHADE, glow: i % 2 ? k : 0 };
  }).filter((q) => q.glow > 0.05);
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'snowman.js', seconds: 20, seed: 7, burst: 1.3,
  parts: [
    { make: ground, at: 2.4 },
    { make: body, at: 3.6, seconds: 1.8, move: melt },
    { make: face, at: 5.4, move: melt },
    { make: arms, at: 6.6, move: melt },
    { make: clothes, at: 7.8, move: melt },
  ],
  after: [{ at: HOT, fn: 'melt' }, { at: COLD, fn: 'weather' }],
  live: weather,
  texts: (t) => [
    { text: LOOP, y: 66, size: 40, alpha: fade(t, 2.6, COLD) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, COLD + 0.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, HOT, 30) },
  ],
  camera: (t) => ({
    yaw: 0.42 * Math.sin((t / 20) * TAU), tilt: 0.12, y: -0.1, zoom: 0.81,
  }),
};
