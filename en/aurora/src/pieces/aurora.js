import { ball, blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the aurora is yours.
const WAVE = 'z = Math.sin(x * 3 + t)';
const CLOSING = 'sky = green + violet';
const WISH = "Here's how you paint an aurora";

const GREEN = [70, 255, 158];
const TEAL = [60, 214, 230];
const VIOLET = [176, 92, 255];
const PINK = [255, 104, 190];
const SNOW = [214, 232, 255];
const NIGHT = [52, 76, 150];
const PINE = [44, 128, 104];
const WOOD = [168, 98, 56];
const LAMP = [255, 208, 96];
const STAR = [226, 236, 255];
const TAU = Math.PI * 2;
const FLOOR = -0.86;

// A curtain of light: bright and green below, dim and violet above.
const curtain = ({ low, tall, far, tint, seed }) => sheet({
  at: (u, v) => {
    const x = mix(-1.55, 1.55, u);
    const foot = 0.13 * Math.sin(x * 1.9 + seed) + 0.05 * Math.sin(x * 5 + seed);
    return [x, low + foot + v ** 1.3 * tall, far];
  },
  count: 30000, glow: 0.95,
  paint: (u, v) => {
    const ray = Math.sin(u * 61 + seed) * Math.sin(u * 23 + seed * 3);
    const high = blend(TEAL, tint, (v - 0.4) * 1.8);
    const color = v < 0.4 ? blend(GREEN, TEAL, v * 2) : high;
    const light = (0.62 + 0.38 * ray) * Math.max(0.04, 1 - v * 0.92);
    return color.map((c) => c * light);
  },
});

function first() {
  return curtain({ low: -0.02, tall: 1.05, far: -0.7, tint: VIOLET, seed: 1 });
}

function second() {
  return curtain({ low: 0.26, tall: 0.95, far: -1.1, tint: PINK, seed: 4 });
}

// Three sines move the curtain: a fold, a ripple and a slow lift.
const waves = (seed) => (t) => {
  const a = (t / 20) * TAU;
  return ([x, y, z]) => {
    const fold = Math.sin(x * 3 + a * 3 + seed) * 0.26;
    const ripple = Math.sin(x * 7 - a * 5 + seed) * 0.07;
    const lift = Math.sin(x * 2 + a * 2 + seed) * 0.07;
    return [x + ripple, y + lift, z + fold + ripple];
  };
};

const ridge = (x, seed) => 0.2 * Math.abs(Math.sin(x * 2.1 + seed))
  + 0.1 * Math.abs(Math.sin(x * 5.3 + seed * 2)) + 0.03 * Math.sin(x * 13);

function mountains() {
  const range = (seed, far, tall, count) => sheet({
    at: (u, v) => {
      const x = mix(-1.6, 1.6, u);
      return [x, FLOOR + v * (0.24 + ridge(x, seed) * tall), far];
    },
    count, paint: (u, v) => blend(NIGHT, SNOW, v > 0.72 ? 0.9 : v * 0.35),
  });
  return [...range(2, -0.55, 1.7, 22000), ...range(5, -0.3, 0.9, 16000)];
}

function lake() {
  return sheet({
    at: (u, v) => [mix(-1.45, 1.45, u), FLOOR - 0.02, mix(-0.3, 1, v)],
    count: 24000, glow: 0.42,
    paint: (u, v) => {
      const mirror = Math.sin(u * 40 + Math.sin(v * 30)) * 0.5 + 0.5;
      return blend(NIGHT, mix(0, 1, v) < 0.6 ? GREEN : TEAL, mirror * 0.7);
    },
  });
}

function forest() {
  const rng = random(15);
  const spots = Array.from({ length: 15 }, (_, i) => (
    [(i < 9 ? -1.35 : 0.72) + rng() * (i < 9 ? 0.72 : 0.68), rng() * 0.3]));
  return spots.flatMap(([x, z], i) => {
    const tall = 0.32 + rng() * 0.26;
    return tube({
      path: (v) => [x, FLOOR + v * tall, 0.1 + z],
      radius: (v) => (1 - v) * 0.1 * (1 - 0.45 * ((v * 4) % 1)) + 0.004,
      count: 1900, paint: (v, u) => ((v * 4) % 1 < 0.3 && i % 2 ? SNOW : PINE),
    });
  });
}

function cabin() {
  const [x, z] = [0.34, 0.42];
  const pane = (u, v) => Math.abs(u - 0.5) < 0.17 && v > 0.25 && v < 0.8;
  const wall = sheet({
    at: (u, v) => [x + (u - 0.5) * 0.36, FLOOR + v * 0.2, z],
    count: 3600, paint: (u, v) => (pane(u, v) ? LAMP : WOOD),
  }).map((q) => (q.color === LAMP ? { ...q, glow: 1 } : q));
  const roof = [-1, 1].flatMap((s) => sheet({
    at: (u, v) => [x + s * v * 0.25, FLOOR + 0.36 - v * 0.19, z + 0.04 - u * 0.3],
    count: 2400, paint: () => SNOW,
  }));
  const gable = sheet({
    at: (u, v) => [x + (u - 0.5) * 0.36 * (1 - v), FLOOR + 0.2 + v * 0.13, z],
    count: 1200, paint: () => WOOD,
  });
  const moon = ball({
    at: [0.9, 1.14, -0.2], size: [0.11, 0.11, 0.11], count: 2600,
    paint: () => STAR,
  });
  return [...wall, ...roof, ...gable, ...moon];
}

function stars(t) {
  const rng = random(19);
  return Array.from({ length: 170 }, (_, i) => {
    const p = [rng() * 4.4 - 2.2, rng() * 2.1 - 0.4, -1.9];
    const blink = Math.sin((t / 20) * TAU * (3 + (i % 5)) + i);
    return { p, color: STAR, glow: 0.45 + 0.4 * blink };
  }).filter((q) => q.glow > 0.12);
}

const across = ([x]) => (x + 1.6) / 3.2;
const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'aurora.js', seconds: 20, seed: 12, burst: 1.3,
  parts: [
    { make: lake, at: 2.4 },
    { make: mountains, at: 3.6 },
    { make: forest, at: 5 },
    { make: cabin, at: 6.2 },
    {
      make: first, at: 7.6, seconds: 2.4, order: across, move: waves(1),
      then: 'curtain',
    },
    { make: second, at: 10, seconds: 2.4, order: across, move: waves(4) },
  ],
  after: [{ at: 12.4, fn: 'waves' }, { at: 17, fn: 'curtain' }],
  live: stars,
  texts: (t) => [
    { text: WAVE, y: 66, size: 40, alpha: fade(t, 2.6, 13) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 13.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 11, 30) },
  ],
  camera: (t) => ({
    yaw: 0.2 * Math.sin((t / 20) * TAU), tilt: 0.12, y: 0.08, zoom: 0.94,
  }),
};
