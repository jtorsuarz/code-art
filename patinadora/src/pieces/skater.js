import {
  ball, blend, mix, random, rotate, sheet, smooth, tube,
} from '../shapes.js';

// Change these lines and the skater is yours.
const SPIN = 'giro += velocidad';
const CLOSING = 'brazos.recoger() // gira más';
const WISH = 'Recoge los brazos y gira más';

const SKIN = [255, 206, 170];
const RED = [232, 50, 80];
const WINE = [142, 26, 66];
const SPARK = [255, 214, 120];
const HAIR = [122, 66, 44];
const WHITE = [246, 250, 255];
const STEEL = [176, 196, 226];
const NIGHT = [36, 30, 48];
const ICE = [150, 206, 250];
const DEEP = [58, 92, 176];
const TAU = Math.PI * 2;
const FLOOR = -1.02;

const limb = (points, thick, count, paint) => tube({
  path: (v) => {
    const k = Math.min(points.length - 1.001, v * (points.length - 1));
    const [i, f] = [Math.floor(k), k % 1];
    return points[i].map((a, j) => mix(a, points[i + 1][j], f));
  },
  radius: (v) => mix(thick[0], thick[1], v), count, paint,
});

// One leg on the ice, the other one bent against the knee.
function legs() {
  const boot = (x, y, z) => [
    ...ball({
      at: [x, y + 0.07, z + 0.03], size: [0.058, 0.07, 0.11], count: 1800,
      paint: () => WHITE,
    }),
    ...sheet({
      at: (u, v) => [x, y - 0.035 + v * 0.045, z + mix(-0.11, 0.17, u)],
      count: 700, paint: () => STEEL,
    }),
  ];
  return [
    ...limb([[0.05, -0.24, 0], [0.04, -0.58, 0.02], [0, -0.9, 0]], [0.088, 0.048],
      6000, () => SKIN),
    ...limb([[-0.06, -0.24, 0], [-0.15, -0.44, 0.3]], [0.088, 0.066],
      3600, () => SKIN),
    ...limb([[-0.15, -0.44, 0.3], [0.02, -0.66, 0.1]], [0.064, 0.046],
      3000, () => SKIN),
    ...boot(0, FLOOR + 0.035, 0), ...boot(0.05, -0.74, 0.1),
  ];
}

function dress() {
  const gem = (a, b, color) =>
    (Math.sin(a * 90) * Math.sin(b * 60) > 0.86 ? SPARK : color);
  const waist = (v) => 0.125 + 0.05 * v + 0.03 * Math.cos(v * 5);
  const bust = tube({
    path: (v) => [0, mix(-0.24, 0.3, v), 0], radius: waist, count: 9000,
    paint: (v, u) => gem(u, v, blend(WINE, RED, 0.4 + v * 0.6)),
  });
  const skirt = sheet({
    at: (u, v) => {
      const a = u * TAU;
      const r = 0.13 + v * 0.36 + 0.035 * v * Math.sin(a * 9);
      const y = -0.16 - v * 0.2 + 0.03 * v * Math.cos(a * 9);
      return [Math.sin(a) * r, y, Math.cos(a) * r];
    },
    count: 14000,
    paint: (u, v) => gem(u, v, blend(RED, SPARK, v > 0.93 ? 0.8 : v * 0.2)),
  });
  return [...bust, ...skirt];
}

function head() {
  const blob = (at, size, count, paint) => ball({ at, size, count, paint });
  const eyes = [-1, 1].flatMap((s) => [
    ...blob([s * 0.056, 0.58, 0.137], [0.022, 0.028, 0.016], 500, () => NIGHT),
    ...blob([s * 0.09, 0.535, 0.12], [0.026, 0.016, 0.016], 300, () => RED),
  ]);
  const smile = tube({
    path: (v) => [mix(-0.04, 0.04, v), 0.51 - 0.018 * Math.sin(v * 3.14), 0.142],
    radius: () => 0.008, count: 300, paint: () => WINE,
  });
  return [
    ...limb([[0, 0.28, 0], [0, 0.46, 0]], [0.062, 0.055], 1600, () => SKIN),
    ...blob([0, 0.57, 0], [0.145, 0.165, 0.15], 8000,
      (x, y, z) => (y > 0.5 || z < 0.05 ? HAIR : SKIN)),
    ...blob([0, 0.61, -0.025], [0.156, 0.15, 0.15], 6000, () => HAIR)
      .filter(({ p }) => p[2] < 0.04 || p[1] > 0.67),
    ...blob([0, 0.76, -0.08], [0.075, 0.07, 0.075], 2400, () => HAIR),
    ...eyes, ...smile,
  ];
}

const SHOULDER = [0.15, 0.24, 0];

function arms() {
  return [-1, 1].flatMap((s) => {
    const [x, y] = SHOULDER;
    return [
      ...limb(
        [[s * x, y, 0], [s * 0.42, y - 0.02, 0.03], [s * 0.7, y + 0.06, 0.06]],
        [0.05, 0.03], 4600, (v) => (v < 0.3 ? RED : SKIN),
      ),
      ...ball({
        at: [s * 0.73, y + 0.075, 0.065], size: [0.055, 0.026, 0.034], count: 700,
        paint: () => SKIN,
      }),
    ];
  });
}

// How far the arms are gathered: 0 is wide open, 1 is over the head.
const gathered = (t) => smooth(10, 12.4, t) - smooth(15.8, 18.2, t);

const gather = (t) => {
  const angle = gathered(t) * 1.42;
  return ([x, y, z]) => {
    const s = Math.sign(x) || 1;
    const arm = [x * s - SHOULDER[0], y - SHOULDER[1], 0];
    const [dx, dy] = rotate(arm, [0, 0, angle]);
    return [s * (SHOULDER[0] + dx), SHOULDER[1] + dy, z];
  };
};

// Slow with the arms open, fast with the arms in: 16 turns in 20 seconds.
function turn(t) {
  const turns = t * 0.1 + 14 * smooth(9, 19.2, t);
  return { at: [0, 0, 0], turn: [0, turns * TAU, 0] };
}

function rink() {
  const line = (r, a) => Math.abs(((r * 7 + a / TAU) % 1) - 0.5) < 0.09;
  return sheet({
    at: (u, v) => {
      const [r, a] = [Math.sqrt(v) * 1.02, u * TAU];
      return [Math.sin(a) * r, FLOOR - 0.01, Math.cos(a) * r];
    },
    count: 34000,
    paint: (u, v) => (line(Math.sqrt(v), u * TAU)
      ? WHITE : blend(ICE, DEEP, 0.2 + v * 0.7)),
  });
}

// The faster the turn, the more ice jumps from the blade.
function shavings(t) {
  const rng = random(47);
  const fast = gathered(t);
  const chips = Array.from({ length: 520 }, (_, i) => {
    const [start, a, h] = [rng(), rng() * TAU, rng()];
    const age = (start + (t / 20) * (22 + (i % 6))) % 1;
    const [r, spin] = [0.06 + age * 0.85, a + age * 2.4];
    const y = FLOOR + 0.02 + h * 1.1 * age * (1 - age);
    const p = [Math.sin(spin) * r, y, Math.cos(spin) * r];
    return { p, color: WHITE, glow: i < 520 * fast ? 1 - age * 0.6 : 0 };
  });
  const dust = Array.from({ length: 130 }, (_, i) => {
    const age = (rng() + (t / 20) * (1 + (i % 3))) % 1;
    const p = [rng() * 3 - 1.5, 1.4 - age * 2.4, rng() * 2 - 1.2];
    return { p, color: ICE, glow: 0.65 };
  });
  return [...chips, ...dust].filter((q) => q.glow > 0.1);
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'skater.js', seconds: 20, seed: 21, burst: 1.3,
  parts: [
    { make: rink, at: 2.4 },
    { make: legs, at: 3.6, spin: turn, then: 'limb' },
    { make: dress, at: 5, spin: turn },
    { make: head, at: 6.4, spin: turn },
    { make: arms, at: 7.6, move: gather, spin: turn },
  ],
  after: [
    { at: 9, fn: 'turn' }, { at: 10.6, fn: 'gather' },
    { at: 13.6, fn: 'shavings' }, { at: 16.4, fn: 'gathered' },
  ],
  live: shavings,
  texts: (t) => [
    { text: SPIN, y: 66, size: 40, alpha: fade(t, 2.6, 9.8) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 10.2, 19.6) },
    { text: WISH, y: 1190, size: 40, alpha: t < 1.3 ? 1 : fade(t, 12.4, 30) },
  ],
  camera: (t) => ({
    yaw: 0.1 * Math.sin((t / 20) * TAU), tilt: 0.16, y: -0.14, zoom: 0.96,
  }),
};
