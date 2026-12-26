import { ball, blend, mix, random, smooth, tube } from '../shapes.js';

// Change these lines and the owl is yours.
const TURN = 'cabeza.girar(270)';
const CLOSING = "console.log('aquí tampoco')";
const WISH = 'Yo, buscando el bug';
const DEGREES = 270; // an owl can really do it

const BROWN = [150, 98, 64];
const DARK = [92, 62, 56];
const CREAM = [246, 222, 182];
const HONEY = [214, 156, 96];
const AMBER = [255, 178, 40];
const NIGHT = [26, 26, 42];
const BEAK = [250, 196, 90];
const LEAF = [74, 160, 104];
const STAR = [210, 224, 255];
const TAU = Math.PI * 2;

// Feathers: rows of scales, each one with a dark edge.
const scales = (a, b, light, deep) => {
  const row = Math.floor(b * 9);
  const x = ((a * 9 + (row % 2) * 0.5) % 1 + 1) % 1;
  const edge = (b * 9) % 1 < 0.3 * (1 + Math.cos((x - 0.5) * TAU));
  return edge ? deep : light;
};

function body() {
  const paint = (x, y, z) => {
    const front = z > 0.3 && Math.abs(x) < 0.7 - y * 0.25;
    const [a, b] = [Math.atan2(x, z) / TAU + 1, y + 2];
    return front ? scales(a * 2, b, CREAM, HONEY) : scales(a * 2, b, BROWN, DARK);
  };
  return ball({
    at: [0, -0.36, 0], size: [0.52, 0.66, 0.46], count: 34000, paint,
  });
}

function wings() {
  return [-1, 1].flatMap((s) => ball({
    at: [s * 0.48, -0.4, 0], size: [0.13, 0.56, 0.36], turn: [0.14, 0, s * 0.12],
    count: 13000, paint: (x, y, z) => scales(z + 3, y + 2, BROWN, DARK),
  }));
}

function branch() {
  const wood = tube({
    path: (v) => [mix(-1.4, 1.4, v), -1.04 + 0.05 * Math.sin(v * 7), 0.1],
    radius: (v) => 0.095 - v * 0.03, count: 13000,
    paint: (v, u) => blend(DARK, BROWN, 0.5 + 0.5 * Math.sin(u * 22 + v * 30)),
  });
  const toes = [-1, 1].flatMap((s) => [-1, 0, 1].flatMap((k) => ball({
    at: [s * 0.2 + k * 0.065, -0.97, 0.2], size: [0.034, 0.08, 0.06],
    count: 700, paint: () => BEAK,
  })));
  const leaves = [-1.16, -0.92, 0.92, 1.16].flatMap((x, i) => ball({
    at: [x, -0.86, 0.12], size: [0.15, 0.055, 0.03],
    turn: [0, 0, i % 2 ? 0.8 : 2.3], count: 1500,
    paint: (a, b) => blend(LEAF, CREAM, b > 0.3 ? 0.3 : 0),
  }));
  return [...wood, ...toes, ...leaves];
}

function head() {
  const skull = ball({
    at: [0, 0.42, 0], size: [0.5, 0.41, 0.42], count: 26000,
    paint: (x, y, z) => scales(Math.atan2(x, z) / 3 + 2, y + 2, BROWN, DARK),
  });
  const tufts = [-1, 1].flatMap((s) => tube({
    path: (v) => [s * (0.26 + v * 0.16), 0.68 + v * 0.26, 0.06],
    radius: (v) => 0.11 * (1 - v) + 0.004, count: 3000,
    paint: (v) => blend(BROWN, DARK, v),
  }));
  return [...skull, ...tufts, ...face()];
}

function face() {
  const disc = (at, size, count, paint) => ball({
    at, size: [size, size, size * 0.55], count, paint,
  });
  const ring = (x, y) => (Math.hypot(x, y) > 0.86 ? DARK : CREAM);
  const eyes = [-1, 1].flatMap((s) => [
    ...disc([s * 0.2, 0.45, 0.31], 0.225, 7000, ring),
    ...disc([s * 0.19, 0.46, 0.41], 0.125, 3600, () => AMBER),
    ...disc([s * 0.185, 0.46, 0.462], 0.07, 1500, () => NIGHT),
    ...disc([s * 0.185 - 0.025, 0.49, 0.5], 0.022, 300, () => CREAM),
  ]);
  const nose = tube({
    path: (v) => [0, 0.4 - v * 0.17, 0.46 + 0.05 * Math.sin(v * 3)],
    radius: (v) => 0.052 * (1 - v) + 0.004, count: 1600, paint: () => BEAK,
  });
  return [...eyes, ...nose];
}

// Only the head turns. The body does not even notice.
function look(t) {
  const there = smooth(9, 11.6, t) - smooth(15, 17.4, t);
  return { at: [0, 0.42, 0], turn: [0, there * (DEGREES / 360) * TAU, 0] };
}

function stars(t) {
  const rng = random(23);
  return Array.from({ length: 150 }, (_, i) => {
    const p = [rng() * 4.4 - 2.2, rng() * 3 - 1.4, -1.8];
    const blink = Math.sin((t / 20) * TAU * 4 + i);
    return { p, color: STAR, glow: 0.42 + 0.36 * blink };
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'owl.js', seconds: 20, seed: 16, burst: 1.3,
  parts: [
    { make: branch, at: 2.4 },
    { make: body, at: 3.6, seconds: 1.8, then: 'scales' },
    { make: wings, at: 5.2 },
    { make: head, at: 6.4, seconds: 1.8, spin: look, then: 'face' },
  ],
  after: [
    { at: 9, fn: 'look' }, { at: 12.4, fn: 'scales' }, { at: 15, fn: 'look' },
  ],
  live: stars,
  texts: (t) => [
    { text: TURN, y: 66, size: 40, alpha: fade(t, 2.6, 12) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 12.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 12, 30) },
  ],
  camera: (t) => ({
    yaw: 0.22 * Math.sin((t / 20) * TAU), tilt: 0.06, y: -0.12, zoom: 0.94,
  }),
};
