import { ball, blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the tree is yours.
const OPENING = 'git log --graph';
const CLOSING = 'git merge kings';
const WISH = 'Happy Three Kings Day';

const BARK = [128, 74, 52];
const PINE = [14, 92, 78];
const FROST = [120, 220, 190];
const ROSE = [255, 92, 156];
const WINE = [225, 29, 72];
const GOLD = [255, 196, 84];
const SNOW = [214, 226, 240];
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

// How wide the tree is at height h: 0 is the lowest branch, 1 the top.
const wide = (h) => 0.06 + 0.72 * Math.max(0, 1 - h) ** 0.85;
const high = (h) => mix(-0.86, 0.98, h);

// The trunk is main: every branch starts from it.
function main() {
  return tube({
    path: (v) => [0, mix(-1.28, 0.9, v), 0],
    radius: (v) => 0.09 * (1.05 - v), count: 9000, paint: () => BARK,
  });
}

// Each bough turns the golden angle and hangs a little at its end.
function boughs() {
  const total = 130;
  return Array.from({ length: total }).flatMap((_, i) => {
    const h = i / total;
    const a = i * GOLDEN;
    const long = wide(h);
    return sheet({
      count: Math.round(500 + 1500 * long),
      at: (u, v) => {
        const comb = 0.75 + 0.25 * Math.sin(v * 60);
        const half = (u - 0.5) * 0.44 * (1 - v * 0.8) * comb * (0.4 + long);
        const y = high(h) - v * v * 0.26 * (0.4 + long) - Math.abs(half) * 0.3;
        const r = v * long;
        return [
          Math.sin(a) * r + Math.cos(a) * half, y,
          Math.cos(a) * r - Math.sin(a) * half,
        ];
      },
      paint: (u, v) => blend(PINE, FROST, Math.max(0, v - 0.55) * 1.5),
    });
  });
}

// Two branches climb in opposite spirals until they merge at the top.
const climb = (side) => (v) => {
  const a = side * v * TAU * 2.5;
  const r = wide(v) + 0.05;
  return [Math.sin(a) * r, high(v) - 0.2 * (1 - v), Math.cos(a) * r];
};

function branches() {
  return [[1, ROSE], [-1, GOLD]].flatMap(([side, color]) => tube({
    path: climb(side), radius: () => 0.017, count: 16000,
    paint: () => color, glow: 0.95,
  }));
}

// A commit is a ball on its branch.
function commits() {
  return [[1, WINE], [-1, GOLD]].flatMap(([side, color]) =>
    Array.from({ length: 15 }).flatMap((_, i) => ball({
      at: climb(side)((i + 0.5) / 15.5), size: [0.062, 0.062, 0.062],
      count: 900, paint: (x, y) => (y > 0.75 ? SNOW : color),
    })));
}

// The crown of the three kings, with one gem per point.
function crown() {
  const band = sheet({
    count: 12000,
    at: (u, v) => {
      const a = u * TAU;
      const point = 0.1 + 0.13 * Math.abs(Math.cos(a * 3)) ** 1.5;
      const r = 0.17 + v * 0.05;
      return [Math.sin(a) * r, 0.98 + v * point, Math.cos(a) * r];
    },
    paint: (u, v) => (v < 0.22 ? WINE : GOLD),
  });
  const gems = Array.from({ length: 6 }).flatMap((_, i) => {
    const a = (i / 6) * TAU;
    return ball({
      at: [Math.sin(a) * 0.22, 1.23, Math.cos(a) * 0.22],
      size: [0.035, 0.035, 0.035], count: 500, paint: () => ROSE,
    });
  });
  return [...band, ...gems];
}

function ground() {
  return sheet({
    count: 16000,
    at: (u, v) => {
      const r = v ** 0.6 * 0.8;
      const y = -1.26 - 0.1 * v + 0.03 * Math.sin(u * TAU * 3) * v;
      return [Math.sin(u * TAU) * r, y, Math.cos(u * TAU) * r];
    },
    paint: (u, v) => blend(SNOW, [62, 74, 104], v),
  });
}

// Every flake falls on its own clock and starts again at the top.
function snow(t) {
  const rng = random(6);
  return Array.from({ length: 260 }, () => {
    const age = (t / 10 + rng()) % 1;
    const x = (rng() - 0.5) * 2.6 + Math.sin(age * 9 + rng() * 6) * 0.05;
    const p = [x, 1.6 - age * 3.1, (rng() - 0.5) * 2.4];
    return { p, color: SNOW, glow: 0.35 + rng() * 0.6, still: true };
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'tree.js', seconds: 20, seed: 6, burst: 1.3,
  parts: [
    { make: ground, at: 2.4, seconds: 1 },
    { make: main, at: 3.2 },
    { make: boughs, at: 4.6, seconds: 2.6 },
    { make: branches, at: 7.4, seconds: 2.2 },
    { make: commits, at: 9.4, seconds: 2 },
    { make: crown, at: 11.6 },
  ],
  after: [{ at: 13.2, fn: 'snow' }],
  live: snow,
  texts: (t) => [
    { text: `$ ${OPENING}`, y: 66, size: 40, alpha: fade(t, 2.6, 9) },
    { text: `$ ${CLOSING}`, y: 66, size: 40, alpha: fade(t, 11.6, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 13.2, 30) },
  ],
  camera: (t) => ({
    yaw: (t / 20) * TAU, tilt: 0.16, y: -0.12, zoom: 0.73,
  }),
};
