import { ball, blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the presents are yours.
const PUSH = "queue.push('gold','incense','myrrh')";
const SHIFT = 'queue.shift()';
const WISH = 'First come, first served';
const START = 11.6;

const FUR = [214, 148, 84];
const DARK = [132, 78, 42];
const CREAM = [255, 224, 176];
const SAND = [150, 110, 82];
const RED = [214, 40, 84];
const GOLD = [255, 204, 92];
const MINT = [84, 214, 170];
const VIOLET = [158, 116, 255];
const INK = [26, 18, 24];
const TAU = Math.PI * 2;
const GROUND = -1.06;

const coat = (x, y) => blend(DARK, FUR, 0.66 + y * 0.34);
const tuft = (x, y) => blend(FUR, DARK, Math.max(0, y) ** 2 * 0.7);

function dunes() {
  return sheet({
    count: 26000,
    at: (u, v) => {
      const [a, r] = [u * TAU, Math.sqrt(v)];
      const [x, z] = [Math.sin(a) * r * 1.16, Math.cos(a) * r * 0.75];
      return [x, GROUND + 0.03 * Math.sin(x * 9 + z * 5), z];
    },
    paint: (u, v) => blend(SAND, GOLD, v < 0.9 ? 0.1 : 0.4),
  });
}

function body() {
  const trunk = { at: [-0.12, -0.08, 0], size: [0.6, 0.32, 0.28] };
  const hump = (x) => ({ at: [x, 0.22, 0], size: [0.2, 0.32, 0.17] });
  const tail = (v) => [-0.7 - v * 0.09, 0.02 - v * 0.42, 0];
  return [
    ...ball({ ...trunk, count: 24000, paint: coat }),
    ...ball({ ...hump(-0.42), count: 8000, paint: tuft }),
    ...ball({ ...hump(0.22), count: 8000, paint: tuft }),
    ...tube({
      path: tail, radius: (v) => 0.02 + v ** 6 * 0.04, count: 2500,
      paint: (v) => blend(FUR, DARK, v),
    }),
  ];
}

// Long bones with a knee; the foot is a soft wide pad.
function legs() {
  return [[-0.5, 1], [-0.44, -1], [0.22, 1], [0.28, -1]].flatMap(([x, s]) => {
    const path = (v) => [
      x + 0.04 * Math.sin(v * Math.PI), mix(-0.14, GROUND + 0.07, v), s * 0.15,
    ];
    const knee = (v) => 0.03 * Math.exp(-((v - 0.52) ** 2) * 120);
    const foot = { at: [x + 0.03, GROUND + 0.06, s * 0.15], count: 1800 };
    return [
      ...tube({
        path, radius: (v) => mix(0.1, 0.042, v ** 0.6) + knee(v), count: 5200,
        paint: (v) => blend(FUR, DARK, v * 0.6),
      }),
      ...ball({ ...foot, size: [0.09, 0.05, 0.07], paint: () => DARK }),
    ];
  });
}

function head() {
  const neck = (v) => [
    0.36 + v * 0.44, -0.08 - 0.3 * Math.sin(v * 2.4) + v * 0.94, 0,
  ];
  const dot = (x, y, z, r, color) => ball({
    at: [x, y, z], size: [r, r, r], count: 700, paint: () => color,
  });
  return [
    ...tube({
      path: neck, radius: (v) => mix(0.17, 0.09, v ** 0.6), count: 11000,
      paint: (v, u) => blend(DARK, FUR, 0.4 + u * 0.6),
    }),
    ...ball({
      at: [0.86, 0.72, 0], size: [0.17, 0.13, 0.11], count: 7000, paint: coat,
    }),
    ...ball({
      at: [1, 0.66, 0], size: [0.13, 0.09, 0.085], count: 5000,
      paint: (x, y) => (Math.abs(y + 0.25) < 0.1 ? DARK : CREAM),
    }),
    ...[-1, 1].flatMap((s) => [
      ...dot(0.9, 0.76, s * 0.1, 0.028, INK),
      ...dot(0.91, 0.77, s * 0.122, 0.01, CREAM),
      ...dot(1.1, 0.69, s * 0.04, 0.014, INK),
      ...ball({
        at: [0.76, 0.86, s * 0.07], size: [0.03, 0.07, 0.03], count: 800,
        paint: () => FUR,
      }),
    ]),
  ];
}

// A cloth over the back, with a border of gold.
function blanket() {
  return sheet({
    count: 13000,
    at: (u, v) => {
      const a = mix(-1.75, 1.75, v);
      const r = 0.36 + 0.02 * Math.sin(u * 20) * Math.abs(v - 0.5);
      return [mix(-0.32, 0.12, u), -0.06 + Math.cos(a) * r, Math.sin(a) * 0.33];
    },
    paint: (u, v) => {
      const edge = Math.min(u, 1 - u, v, 1 - v) < 0.07;
      const spot = Math.sin(u * 25) * Math.sin(v * 44) > 0.72;
      return edge || spot ? GOLD : RED;
    },
  });
}

// A present: six faces, a ribbon in a cross and a bow.
function box([x, y, z], size, color, count = 900) {
  const faces = [0, 1, 2].flatMap((axis) => [-1, 1].flatMap((side) => sheet({
    count,
    at: (u, v) => {
      const p = [u * 2 - 1, v * 2 - 1];
      p.splice(axis, 0, side);
      return [x + p[0] * size, y + p[1] * size, z + p[2] * size];
    },
    paint: (u, v) =>
      (Math.min(Math.abs(u - 0.5), Math.abs(v - 0.5)) < 0.09 ? CREAM : color),
  })));
  const bow = [-1, 1].flatMap((s) => ball({
    at: [x + s * size * 0.4, y + size * 1.25, z], count: count / 3,
    size: [size * 0.4, size * 0.26, size * 0.2], paint: () => CREAM,
  }));
  return [...faces, ...bow];
}

function presents() {
  return [
    ...box([-0.2, 0.45, 0.04], 0.14, MINT, 1800),
    ...box([0, 0.42, 0.04], 0.1, VIOLET, 1400),
    ...box([-0.13, 0.72, 0.02], 0.1, GOLD, 1400),
  ];
}

// The legs swing in pairs: one front leg with the opposite back leg.
const walk = (t) => {
  const swing = 0.2 * Math.sin((t / 2.5) * TAU);
  return ([x, y, z]) => {
    const pair = x > -0.12 === z > 0 ? 1 : -1;
    const down = Math.max(0, -0.14 - y);
    return [x + pair * swing * down, y, z];
  };
};

// First in, first out: the oldest present leaves, a new one waits.
function queue(t) {
  const out = [];
  const gone = (t - START) / 1.2;
  if (gone < 0) return stars(t);
  const colors = [GOLD, MINT, VIOLET, RED];
  for (let i = 0; i < 11; i += 1) {
    const place = i - Math.max(0, gone - 1);
    const leave = Math.max(0, -place);
    if (place > 5.5 || leave > 1) continue;
    const x = -0.76 + Math.max(0, place) * 0.36;
    const at = [x, GROUND + 0.12 + leave * 0.9, 0.62];
    const glow = (1 - leave) * Math.min(1, gone * 2, (19.7 - t) * 2);
    if (glow <= 0.05) continue;
    for (const q of box(at, 0.09, colors[i % 4], 260)) {
      const lit = 0.65 + 0.35 * Math.max(q.n[1], q.n[2]);
      out.push({ p: q.p, color: q.color, glow: glow * lit });
    }
  }
  return [...out, ...stars(t)];
}

function stars(t) {
  const rng = random(6);
  return Array.from({ length: 70 }, (_, i) => {
    const p = [rng() * 2.6 - 1.3, 0.3 + rng() * 1.1, -1];
    const blink = Math.sin((t / 20) * TAU * (2 + (i % 5)) + i);
    return { p, color: CREAM, glow: 0.45 + 0.4 * blink, still: true };
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'camel.js', seconds: 20, seed: 4, burst: 1.3,
  parts: [
    { make: dunes, at: 2.4, seconds: 1 },
    { make: legs, at: 3.4, move: walk },
    { make: body, at: 4.8 },
    { make: head, at: 6.2 },
    { make: blanket, at: 7.8, seconds: 1.2 },
    { make: presents, at: 9.2, seconds: 1.6 },
  ],
  after: [{ at: START, fn: 'queue' }],
  live: queue,
  texts: (t) => [
    { text: PUSH, y: 66, size: 40, alpha: fade(t, 2.6, START) },
    { text: SHIFT, y: 66, size: 40, alpha: fade(t, START + 0.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, START, 30) },
  ],
  camera: (t) => ({
    yaw: 0.35 * Math.sin((t / 20) * TAU), tilt: 0.12, y: -0.03, x: 0.06,
    zoom: 0.84,
  }),
};
