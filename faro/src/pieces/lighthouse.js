import { ball, blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the lighthouse is yours.
const TIMER = 'setInterval(darVuelta, 5000)';
const CLOSING = '// sin clearInterval()';
const WISH = 'Un setInterval junto al mar';

const WHITE = [250, 250, 255];
const RED = [232, 52, 66];
const ROCK = [112, 104, 134];
const COAL = [58, 54, 88];
const IRON = [70, 78, 120];
const GLASS = [150, 210, 240];
const LAMP = [255, 224, 130];
const SEA = [40, 104, 186];
const DEEP = [22, 48, 120];
const FOAM = [196, 236, 255];
const MOON = [255, 246, 214];
const TAU = Math.PI * 2;
const WATER = -0.92;
const LIGHT = 0.72; // the height of the lamp

function sea() {
  return sheet({
    at: (u, v) => {
      const [x, z] = [mix(-1.9, 1.9, u), mix(-1.4, 0.82, v)];
      return [x, WATER + 0.02 * Math.sin(x * 7 + z * 5), z];
    },
    count: 36000, glow: 0.62,
    paint: (u, v) => {
      const crest = Math.sin(u * 50 + Math.sin(v * 22) * 2.4) > 0.9;
      return crest ? FOAM : blend(DEEP, SEA, v);
    },
  });
}

function rocks() {
  const rng = random(29);
  return Array.from({ length: 13 }).flatMap((_, i) => {
    const [a, r] = [(i / 13) * TAU, i % 3 ? 0.52 : 0.3];
    const s = 0.2 + rng() * 0.14;
    return ball({
      at: [Math.sin(a) * r, WATER + 0.04, Math.cos(a) * r * 0.8],
      size: [s * 1.2, s, s], turn: [rng(), rng() * 6, rng()], count: 3000,
      paint: (x, y, z) => blend(COAL, ROCK, 0.6 + 0.4 * Math.sin(x * 9 + z * 7)),
      warp: (x, y, z) => [x, y, z].map((k) => Math.round(k * 2.6) / 5.2 + k / 2),
    });
  });
}

// Five stripes, a door at the bottom and three small windows.
function tower() {
  const near = (u, v, y, h) => Math.abs(u - 0.5) < 0.045 && Math.abs(v - y) < h;
  return tube({
    path: (v) => [0, mix(WATER + 0.12, 0.52, v), 0],
    radius: (v) => 0.34 - 0.14 * v ** 0.8, count: 34000,
    paint: (v, u) => {
      if (near(u, v, 0.09, 0.07)) return COAL;
      if ([0.34, 0.58, 0.8].some((y) => near(u, v, y, 0.026))) return COAL;
      return Math.floor(v * 5) % 2 ? RED : WHITE;
    },
  });
}

function gallery() {
  const ring = (y, r, thick, count) => tube({
    path: (v) => [Math.sin(v * TAU) * r, y, Math.cos(v * TAU) * r],
    radius: () => thick, count, paint: () => IRON,
  });
  const floor = tube({
    path: (v) => [0, 0.5 + v * 0.06, 0], radius: () => 0.3, count: 5000,
    paint: () => IRON,
  });
  const posts = Array.from({ length: 14 }).flatMap((_, i) => tube({
    path: (v) => [
      Math.sin((i / 14) * TAU) * 0.3, 0.56 + v * 0.14,
      Math.cos((i / 14) * TAU) * 0.3,
    ],
    radius: () => 0.01, count: 260, paint: () => IRON,
  }));
  return [...floor, ...ring(0.7, 0.3, 0.014, 2600), ...posts];
}

function lantern() {
  const room = tube({
    path: (v) => [0, mix(0.56, 0.88, v), 0], radius: () => 0.17, count: 3000,
    paint: (v, u) => ((u * 8) % 1 < 0.16 ? IRON : GLASS),
  });
  const dome = ball({
    at: [0, 0.88, 0], size: [0.22, 0.17, 0.22], count: 5000, paint: () => RED,
  }).filter(({ p }) => p[1] > 0.87);
  const tip = tube({
    path: (v) => [0, 1.03 + v * 0.16, 0], radius: () => 0.014, count: 500,
    paint: () => IRON,
  });
  return [...room, ...dome, ...tip];
}

// One turn every 5000 milliseconds: four turns in the film.
const angle = (t) => (t / 5) * TAU + 0.9;

function beam(t) {
  if (t > 1.3 && t < 9.6) return sky(t);
  const rng = random(31);
  const a = angle(t);
  const rays = Array.from({ length: 9000 }, (_, i) => {
    const r = 0.1 + rng() ** 0.8 * 2.3;
    const [side, up] = [rng() - 0.5, rng() - 0.5];
    const turn = a + (i % 2) * Math.PI + side * 0.24;
    const p = [Math.sin(turn) * r, LIGHT + up * r * 0.2, Math.cos(turn) * r];
    return { p, color: LAMP, glow: Math.max(0.12, 0.95 - r * 0.36) };
  });
  const lamp = Array.from({ length: 700 }, () => {
    const [b, h] = [rng() * TAU, rng() - 0.5];
    const p = [Math.sin(b) * 0.18, LIGHT + h * 0.2, Math.cos(b) * 0.18];
    return { p, color: WHITE, glow: 1 };
  });
  return [...rays, ...lamp, ...sky(t)];
}

function sky(t) {
  const rng = random(30);
  const stars = Array.from({ length: 150 }, (_, i) => {
    const p = [rng() * 4.4 - 2.2, rng() * 2.4 - 0.7, -1.9];
    const blink = Math.sin((t / 20) * TAU * 5 + i);
    return { p, color: FOAM, glow: 0.45 + 0.35 * blink };
  });
  const moon = Array.from({ length: 1400 }, () => {
    const [a, r] = [rng() * TAU, Math.sqrt(rng()) * 0.24];
    const p = [-1.02 + Math.cos(a) * r, 0.98 + Math.sin(a) * r, -1.8];
    return { p, color: MOON, glow: 0.9 };
  });
  return [...stars, ...moon];
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'lighthouse.js', seconds: 20, seed: 29, burst: 1.3,
  parts: [
    { make: sea, at: 2.4 },
    { make: rocks, at: 3.6 },
    { make: tower, at: 4.8, seconds: 2 },
    { make: gallery, at: 6.8 },
    { make: lantern, at: 8, seconds: 1.4 },
  ],
  after: [
    { at: 9.6, fn: 'beam' }, { at: 13, fn: 'angle' }, { at: 16.4, fn: 'sky' },
  ],
  live: beam,
  texts: (t) => [
    { text: TIMER, y: 66, size: 40, alpha: fade(t, 2.6, 13.6) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 14, 19.6) },
    { text: WISH, y: 1190, size: 40, alpha: t < 1.3 ? 1 : fade(t, 10.4, 30) },
  ],
  camera: (t) => ({
    yaw: 0.2 * Math.sin((t / 20) * TAU), tilt: 0.12, y: 0.04, zoom: 0.92,
  }),
};
