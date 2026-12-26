import { ball, blend, mix, random, sheet, smooth, tube } from '../shapes.js';

// Change these lines and the cabin is yours.
const RULE = 'if (esDeNoche) luz.encender()';
const CLOSING = 'if (vuelves) puerta.abrir()';
const WISH = 'Si vuelves tarde, hay luz';
const DUSK = 11; // the second when the light comes on

const LOG = [176, 104, 60];
const BARK = [104, 62, 52];
const SNOW = [236, 246, 255];
const BLUE = [104, 140, 214];
const PINE = [44, 132, 100];
const STONE = [140, 138, 158];
const DOOR = [196, 60, 66];
const GLASS = [58, 72, 124];
const LAMP = [255, 208, 96];
const TAU = Math.PI * 2;
const FLOOR = -0.88;

const log = (from, to, count = 2600) => tube({
  path: (v) => from.map((a, k) => mix(a, to[k], v)),
  radius: () => 0.062, count,
  paint: (v, u) => blend(BARK, LOG, 0.6 + 0.4 * Math.sin(v * 50 + u * 9)),
});

// Seven logs per wall, one on top of another.
function walls() {
  return Array.from({ length: 7 }).flatMap((_, i) => {
    const y = FLOOR + 0.06 + i * 0.11;
    return [
      ...log([-0.76, y, 0.4], [0.76, y, 0.4], 5200),
      ...log([-0.68, y + 0.05, 0.5], [-0.68, y + 0.05, -0.5]),
      ...log([0.68, y + 0.05, 0.5], [0.68, y + 0.05, -0.5]),
    ];
  });
}

function gable() {
  return Array.from({ length: 5 }).flatMap((_, i) => {
    const wide = 0.68 * (1 - i / 5.4);
    return log([-wide, i * 0.11 - 0.05, 0.4], [wide, i * 0.11 - 0.05, 0.4]);
  });
}

function roof() {
  return [-1, 1].flatMap((s) => {
    const slab = (lift, count) => sheet({
      at: (u, v) => [
        s * v * 0.92, 0.62 + lift - v * 0.74 + 0.02 * Math.sin(u * 17 + v * 9),
        mix(0.62, -0.62, u),
      ],
      count, paint: (u, v) => blend(SNOW, BLUE, v * 0.3),
    });
    const edge = sheet({
      at: (u, v) => [s * u * 0.92, 0.62 - u * 0.74 + v * 0.1, 0.62],
      count: 3600, paint: (u, v) => (v < 0.35 ? BARK : SNOW),
    });
    return [...slab(0.1, 15000), ...edge];
  });
}

function chimney() {
  const top = (v) => [0.46, mix(0.2, 0.82, v), -0.1];
  const brick = (v, u) =>
    blend(BARK, STONE, (v * 6) % 1 < 0.2 ? 0.2 : 0.7 + u * 0.3);
  const cap = ball({
    at: [0.46, 0.84, -0.1], size: [0.15, 0.05, 0.15], count: 1800,
    paint: () => SNOW,
  });
  const stack = tube({
    path: top, radius: () => 0.12, count: 5000, paint: brick,
  });
  return [...stack, ...cap];
}

const board = (x, y, w, h, z, count, paint) => sheet({
  at: (u, v) => [x + (u - 0.5) * w, y + v * h, z], count, paint,
});
const bars = (u, v) => Math.min(u, v, 1 - u, 1 - v) < 0.1
  || Math.abs(u - 0.5) < 0.05 || Math.abs(v - 0.5) < 0.05;
const WINDOW = [-0.36, -0.56, 0.42, 0.34];

function door() {
  const plank = (u) => blend(BARK, DOOR, (u * 4) % 1 < 0.14 ? 0.3 : 1);
  return [
    ...board(0.3, FLOOR, 0.36, 0.62, 0.475, 5200, plank),
    ...board(...WINDOW, 0.475, 5200, (u, v) => (bars(u, v) ? SNOW : GLASS)),
    ...ball({
      at: [0.42, -0.6, 0.5], size: [0.025, 0.025, 0.025], count: 400,
      paint: () => LAMP,
    }),
  ];
}

function ground() {
  const drift = (x, z) => 0.05 * Math.sin(x * 3 + 1) * Math.cos(z * 2);
  return sheet({
    at: (u, v) => {
      const [r, a] = [Math.sqrt(v) * 1.36, u * TAU];
      const [x, z] = [Math.sin(a) * r, Math.cos(a) * r * 0.9];
      return [x, FLOOR - 0.02 + drift(x, z), z];
    },
    count: 34000, paint: (u, v) => blend(SNOW, BLUE, 0.25 + v * 0.5),
  });
}

function pines() {
  const spots = [
    [-1.02, -0.2, 1.3], [1.02, -0.3, 1.5], [-0.98, 0.5, 0.7], [1, 0.4, 0.8],
  ];
  return spots.flatMap(([x, z, tall]) => tube({
    path: (v) => [x, FLOOR + v * tall, z],
    radius: (v) => (1 - v) * tall * 0.24 * (1 - 0.45 * ((v * 5) % 1)) + 0.004,
    count: 7000, paint: (v) => ((v * 5) % 1 < 0.3 ? SNOW : PINE),
  }));
}

// The window, the light on the snow and the smoke: all of it waits for the night.
function light(t) {
  const on = t < 1.3 ? 1 : smooth(DUSK, DUSK + 0.6, t);
  if (!on) return stars(t);
  const rng = random(4);
  const [x, y, w, h] = WINDOW;
  const glass = Array.from({ length: 5200 }, () => [rng(), rng()])
    .filter(([u, v]) => !bars(u, v))
    .map(([u, v]) => ({
      p: [x + (u - 0.5) * w, y + v * h, 0.482], color: LAMP, glow: on,
    }));
  const pool = Array.from({ length: 2600 }, () => {
    const [u, v] = [rng() - 0.5, rng()];
    const p = [x + u * (w + v * 0.4), FLOOR + 0.05, 0.56 + v * 0.55];
    return { p, color: LAMP, glow: on * (1 - v * 0.6) * 0.9 };
  });
  return [...glass, ...pool, ...smoke(t, on), ...stars(t)];
}

function smoke(t, on) {
  const rng = random(8);
  return Array.from({ length: 900 }, (_, i) => {
    const [start, a, r] = [rng(), rng() * TAU, Math.sqrt(rng())];
    const age = (start + (t / 20) * (3 + (i % 2))) % 1;
    const wide = 0.05 + age * 0.17;
    const sway = Math.sin(age * 6 - (t / 20) * TAU * 3) * 0.1 * age;
    const p = [0.46 + Math.cos(a) * r * wide + sway, 0.88 + age * 0.62, -0.1];
    return { p, color: STONE, glow: on * (1 - age) * 0.75 };
  }).filter((q) => q.glow > 0.1);
}

function stars(t) {
  const rng = random(21);
  return Array.from({ length: 120 }, (_, i) => {
    const p = [rng() * 4.4 - 2.2, rng() * 2.4 - 0.5, -1.9];
    const blink = Math.sin((t / 20) * TAU * 5 + i);
    return { p, color: SNOW, glow: 0.45 + 0.35 * blink };
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'cabin.js', seconds: 20, seed: 15, burst: 1.3,
  parts: [
    { make: ground, at: 2.4 },
    { make: walls, at: 3.6, seconds: 2, then: 'log' },
    { make: gable, at: 5.6 },
    { make: roof, at: 6.8 },
    { make: chimney, at: 8 },
    { make: door, at: 8.8, seconds: 1.2 },
    { make: pines, at: 9.8, seconds: 1.2 },
  ],
  after: [{ at: DUSK, fn: 'light' }, { at: 14.6, fn: 'smoke' }],
  live: light,
  texts: (t) => [
    { text: RULE, y: 66, size: 40, alpha: fade(t, 2.6, 14) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 14.4, 19.6) },
    { text: WISH, y: 1190, size: 44, alpha: t < 1.3 ? 1 : fade(t, 12, 30) },
  ],
  camera: (t) => ({
    yaw: -0.26 + 0.2 * Math.sin((t / 20) * TAU), tilt: 0.16, y: -0.04, zoom: 0.8,
  }),
};
