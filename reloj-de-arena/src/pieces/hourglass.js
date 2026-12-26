import { blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the sand is yours.
const TIMER = 'setTimeout(caer, i * 10)';
const CLOSING = 'await todosLosGranos()';
const WISH = 'Paciencia: compilando';
const START = 8.6; // the second when the sand starts to fall
const END = 19.4;

const WOOD = [140, 78, 40];
const HONEY = [226, 150, 82];
const GLASS = [150, 214, 255];
const SAND = [255, 206, 120];
const DUNE = [226, 140, 60];
const PALE = [255, 244, 214];
const TAU = Math.PI * 2;
const TOP = 0.92;

// Half width of the glass at height y: two bulbs and a thin neck.
const wide = (y) => {
  const h = Math.min(1, Math.abs(y) / TOP);
  const bulb = Math.sin(Math.min(1, h * 1.45) * (Math.PI / 2)) ** 1.5;
  return 0.045 + 0.5 * bulb - 0.07 * Math.max(0, h - 0.75) * 4;
};
const spin = (u, r, y) => [Math.sin(u * TAU) * r, y, Math.cos(u * TAU) * r];

function frame() {
  const grain = (u, v) => {
    const line = Math.sin(v * 60 + Math.sin(u * 20) * 2) * 0.5 + 0.5;
    return blend(WOOD, HONEY, line * 0.8);
  };
  const lids = [-1, 1].flatMap((side) => {
    const [near, away] = [side * TOP, side * (TOP + 0.15)];
    const edge = (u, v) => spin(u, 0.7, mix(near, away, v));
    const plate = (y) => (u, v) => spin(u, Math.sqrt(v) * 0.7, y);
    return [
      ...sheet({ at: edge, count: 9000, paint: grain }),
      ...sheet({ at: plate(away), count: 9000, paint: grain }),
      ...sheet({ at: plate(near), count: 7000, paint: grain }),
    ];
  });
  const posts = [0, 1, 2, 3].flatMap((i) => tube({
    path: (v) => spin(i / 4 + 0.125, 0.62, mix(-TOP, TOP, v)),
    radius: (v) => 0.034 + 0.016 * Math.abs(Math.sin(v * TAU * 1.5)),
    count: 5000, paint: grain,
  }));
  return [...lids, ...posts];
}

// The glass is only its reflections: thin lines from lid to lid.
function glass() {
  const lines = sheet({
    at: (u, v) => {
      const y = mix(-TOP, TOP, v);
      return spin(Math.round(u * 16) / 16, wide(y) + 0.02, y);
    },
    count: 7000, glow: 0.45, paint: () => GLASS,
  });
  const neck = sheet({
    at: (u, v) => spin(u, wide(v * 0.1 - 0.05) + 0.02, v * 0.1 - 0.05),
    count: 1500, glow: 0.8, paint: () => PALE,
  });
  return [...lines, ...neck];
}

const speckle = (u, v) => {
  const k = Math.sin(u * 910) * Math.sin(v * 670) * 0.5 + 0.5;
  return blend(DUNE, k > 0.8 ? PALE : SAND, 0.35 + k * 0.6);
};

// Sand between two heights, with a slope on top (a hollow or a pile).
function heap(low, high, slope) {
  const side = (u, v) => {
    const y = mix(low, high, v);
    return spin(u, wide(y) * 0.95, y);
  };
  const cover = (u, v) => {
    const r = Math.sqrt(v);
    return spin(u, r * wide(high) * 0.95, high + (1 - r) * slope);
  };
  return [
    ...sheet({ at: side, count: 22000, paint: speckle }),
    ...sheet({ at: cover, count: 12000, paint: speckle }),
  ];
}

function above() {
  return heap(0.03, 0.62, -0.16);
}

function below() {
  return heap(-TOP + 0.01, -0.5, 0.2);
}

// How much has fallen: nothing at START, everything at END.
const fallen = (t) =>
  (t < 2.3 ? 1 : Math.max(0, Math.min(1, (t - START) / (END - START))));

// Sand keeps to the glass: a lower level is also a narrower one.
const level = (y, to, [x, z]) => {
  const k = wide(to) / wide(y);
  return [x * k, to, z * k];
};
const drain = (t) => {
  const k = mix(1, 0.45, fallen(t));
  return ([x, y, z]) => level(y, y * k, [x, z]);
};
const fill = (t) => {
  const k = mix(0.3, 1, fallen(t));
  return ([x, y, z]) => level(y, -TOP + (y + TOP) * k, [x, z]);
};

// One grain after another through the neck, and a few that bounce.
function fall(t) {
  const rng = random(4);
  const out = [];
  const floor = -TOP + 0.62 * mix(0.3, 1, fallen(t));
  if (t > 1.3 && (t < START || t > END + 0.4)) return out;
  for (let i = 0; i < 150; i += 1) {
    const age = (t * 1.6 + rng()) % 1;
    const [a, spread] = [rng() * TAU, rng() * 0.03];
    const r = spread * (0.4 + age);
    const p = [Math.sin(a) * r, 0.02 - age * age * (0.02 - floor), 0.1];
    out.push({ p, color: i % 3 ? SAND : PALE, glow: 1 });
  }
  for (let i = 0; i < 60; i += 1) {
    const age = (t * 1.3 + rng()) % 1;
    const [a, far] = [rng() * TAU, 0.1 + rng() * 0.24];
    const y = floor + Math.sin(age * Math.PI) * 0.09 - age * 0.12;
    const p = [Math.sin(a) * far * age, y, 0.3 + Math.cos(a) * far * age];
    out.push({ p, color: PALE, glow: 0.9 - age * 0.5 });
  }
  return out;
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'hourglass.js', seconds: 20, seed: 2, burst: 1.3,
  parts: [
    { make: frame, at: 2.4, seconds: 1.8 },
    { make: glass, at: 4.2 },
    { make: above, at: 5.6, move: drain },
    { make: below, at: 7, move: fill },
  ],
  after: [{ at: START, fn: 'fall' }],
  live: fall,
  texts: (t) => [
    { text: TIMER, y: 66, size: 40, alpha: fade(t, 2.6, START) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, START + 0.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 12, 30) },
  ],
  camera: (t) => ({ yaw: (t / 20) * TAU, tilt: 0.16, y: 0.02, zoom: 0.82 }),
};
