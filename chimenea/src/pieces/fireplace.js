import { ball, blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the fire is yours.
const NOISE = 'fuego = ruido(x, y - t)';
const CLOSING = 'if (domingo) descansar()';
const WISH = 'Domingo sin deploys';

const BRICK = [206, 92, 62];
const DARK = [120, 48, 40];
const MORTAR = [96, 74, 84];
const WOOD = [150, 88, 46];
const HONEY = [226, 154, 84];
const HEAT = [
  [255, 250, 214], [255, 214, 84], [255, 138, 34], [226, 56, 30], [96, 24, 30],
];
const WAX = [255, 244, 220];
const GREEN = [70, 170, 104];
const TAU = Math.PI * 2;
const FLOOR = -0.98;

// Smooth noise: random heights, joined with soft curves. It repeats every 20.
const HILLS = Array.from({ length: 20 }, random(77));
const noise = (x) => {
  const i = Math.floor(x);
  const [k, wrap] = [x - i, (n) => HILLS[((n % 20) + 20) % 20]];
  return mix(wrap(i), wrap(i + 1), k * k * (3 - 2 * k)) * 2 - 1;
};

const brick = (x, y) => {
  const row = Math.floor(y / 0.13);
  const [a, b] = [((x / 0.3 + (row % 2) * 0.5) % 1 + 1) % 1, (y / 0.13) - row];
  if (a < 0.08 || b < 0.16) return MORTAR;
  const burnt = Math.sin(row * 7 + Math.floor(x / 0.3) * 3);
  return blend(DARK, BRICK, 0.55 + 0.45 * burnt);
};

// The opening is an arch: everything inside it stays empty.
const hole = (x, y) => Math.abs(x) < 0.62 && y < 0.02 + 0.2 * Math.cos(x * 2.3);

function bricks() {
  const face = sheet({
    at: (u, v) => [mix(-1, 1, u), mix(FLOOR, 0.46, v), 0.3],
    count: 62000, paint: (u, v) => brick(mix(-1, 1, u), mix(FLOOR, 0.46, v) + 2),
  }).filter(({ p }) => !hole(p[0], p[1]));
  const back = sheet({
    at: (u, v) => [mix(-0.8, 0.8, u), mix(FLOOR, 0.34, v), -0.3],
    count: 9000, glow: 0.12, paint: () => DARK,
  });
  return [...face, ...back];
}

function mantel() {
  const grain = (a, k) => blend(WOOD, HONEY, noise(a) * 0.5 + k);
  const board = (y, z, deep) => sheet({
    at: (u, v) => [mix(-1.14, 1.14, u), y + v * 0.12, z],
    count: 9000, paint: (u, v) => grain(u * 9 + v * 40, deep),
  });
  const top = sheet({
    at: (u, v) => [mix(-1.14, 1.14, u), 0.6, mix(-0.1, 0.44, v)],
    count: 9000, paint: (u, v) => grain(u * 9 + v * 14, 0.6),
  });
  const base = sheet({
    at: (u, v) => [mix(-1.1, 1.1, u), FLOOR - 0.02, mix(-0.3, 0.75, v)],
    count: 14000, paint: (u, v) => brick(mix(-1.2, 1.2, u), v * 0.8 + 2),
  });
  return [...board(0.48, 0.44, 0.5), ...top, ...base];
}

function logs() {
  const log = (from, to) => tube({
    path: (v) => from.map((a, k) => mix(a, to[k], v)),
    radius: () => 0.085, count: 5000,
    paint: (v, u) => blend(WOOD, HONEY, noise(u * 14 + v * 3) * 0.5 + 0.4),
  });
  return [
    ...log([-0.46, FLOOR + 0.09, 0.12], [0.46, FLOOR + 0.09, 0.16]),
    ...log([-0.4, FLOOR + 0.1, -0.08], [0.4, FLOOR + 0.1, -0.06]),
    ...log([-0.36, FLOOR + 0.16, 0.12], [0.3, FLOOR + 0.32, 0]),
  ];
}

function candles() {
  const stick = (x, tall) => tube({
    path: (v) => [x, 0.6 + v * tall, 0.2], radius: () => 0.05,
    count: 2600, paint: () => WAX,
  });
  const leaves = Array.from({ length: 30 }).flatMap((_, i) => ball({
    at: [mix(-0.56, 0.56, i / 29), 0.66 + 0.04 * Math.sin(i * 2.4), 0.24],
    size: [0.07, 0.03, 0.04], turn: [0, 0, i * 1.3], count: 260,
    paint: () => (i % 5 === 2 ? HEAT[3] : GREEN),
  }));
  return [[-0.94, 0.3], [-0.74, 0.2], [0.74, 0.24], [0.94, 0.34]]
    .flatMap(([x, tall]) => stick(x, tall)).concat(leaves);
}

// Every letter of the fire climbs; the noise pushes it aside.
function flames(t) {
  const rng = random(6);
  const out = [];
  if (t > 1.3 && t < 8) return out;
  const grown = t < 1.3 ? 1 : Math.min(1, (t - 8) / 2);
  for (let i = 0; i < 7000; i += 1) {
    const [start, side, z] = [rng(), rng() * 2 - 1, rng() * 0.3 - 0.12];
    const age = (start + (t / 20) * (14 + (i % 5))) % 1;
    const wave = 0.86 + 0.24 * noise(side * 3 + t * 2);
    const tall = wave * (1.05 - side * side * 0.65);
    const push = noise(side * 2 + age * 3 - t * 3) * 0.2 * age;
    const x = side * 0.5 * (1 - age * 0.7) + push;
    const y = FLOOR + 0.12 + age * tall * grown;
    const heat = age * 3.2 + Math.abs(side) * 1.1 + rng() * 0.5;
    const color = HEAT[Math.min(4, Math.floor(heat))];
    out.push({ p: [x, y, z], color, glow: 1 - age * 0.45 });
  }
  return [...out, ...sparks(t, rng), ...wicks(t)];
}

function sparks(t, rng) {
  return Array.from({ length: 60 }, (_, i) => {
    const [start, x] = [rng(), rng() - 0.5];
    const age = (start + (t / 20) * (6 + (i % 4))) % 1;
    const p = [x + noise(i + age * 4) * 0.2, FLOOR + 0.3 + age * 0.75, 0.24];
    return { p, color: HEAT[1], glow: 1 - age };
  });
}

function wicks(t) {
  const tips = [[-0.94, 0.9], [-0.74, 0.8], [0.74, 0.84], [0.94, 0.94]];
  return tips.flatMap(([x, y], n) => Array.from({ length: 90 }, (_, i) => {
    const h = i / 90;
    const r = 0.036 * Math.sin(Math.PI * Math.min(1, h * 0.8 + 0.2));
    const sway = noise(n * 5 + t * 3) * 0.03 * h;
    const p = [x + Math.sin(i * 2.4) * r + sway, y + 0.02 + h * 0.15, 0.27];
    return { p, color: HEAT[h > 0.6 ? 1 : 0], glow: 1 };
  }));
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'fireplace.js', seconds: 20, seed: 10, burst: 1.3,
  parts: [
    { make: bricks, at: 2.4, seconds: 1.8, then: 'brick' },
    { make: mantel, at: 4.2 },
    { make: candles, at: 5.4 },
    { make: logs, at: 6.6 },
  ],
  after: [
    { at: 8, fn: 'flames' }, { at: 12, fn: 'noise' }, { at: 16, fn: 'sparks' },
  ],
  live: flames,
  texts: (t) => [
    { text: NOISE, y: 66, size: 40, alpha: fade(t, 2.6, 12.6) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 13, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 10, 30) },
  ],
  camera: (t) => ({
    yaw: 0.3 * Math.sin((t / 20) * TAU), tilt: 0.12, y: -0.02, zoom: 0.85,
  }),
};
