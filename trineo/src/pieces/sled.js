import { ball, blend, mix, random, rotate, sheet, tube } from '../shapes.js';

// Change these lines and the sled is yours.
const PUSH = 'velocidad += gravedad';
const CLOSING = 'posicion += velocidad';
const WISH = 'Ojalá un lunes cuesta abajo';
const SLOPE = 0.32; // how steep the hill is, in radians
const START = 9; // the second when it lets go

const WOOD = [206, 136, 74];
const DARK = [132, 78, 52];
const RED = [230, 58, 72];
const STEEL = [196, 212, 236];
const DUCK = [255, 214, 62];
const BEAK = [255, 134, 40];
const NIGHT = [28, 28, 46];
const SNOW = [238, 248, 255];
const BLUE = [116, 160, 232];
const PINE = [46, 136, 104];
const TAU = Math.PI * 2;

// Everything is drawn on flat ground and then tipped downhill.
const tip = (p) => rotate(p, [0, 0, -SLOPE]);
const downhill = (points) =>
  points.map((q) => ({ ...q, p: tip(q.p), n: tip(q.n) }));

// Gravity adds the same speed every second, so the distance grows with its square.
const GAP = 4.4; // the trees repeat every GAP
const GRAVITY = (GAP * 8) / (20 - START) ** 2;
const travelled = (t) => (t < 1.3
  ? GRAVITY * (20 - START) * t
  : (GRAVITY * Math.max(0, t - START) ** 2) / 2);

function runners() {
  const rail = (v) => {
    if (v < 0.7) return [mix(-0.8, 0.5, v / 0.7), -0.7];
    const a = ((v - 0.7) / 0.3) * 3.6;
    return [0.5 + Math.sin(a) * 0.21, -0.49 - Math.cos(a) * 0.21];
  };
  return downhill([-0.27, 0.27].flatMap((z) => [
    ...tube({
      path: (v) => [...rail(v), z], radius: () => 0.036, count: 6500,
      paint: (v, u) => (u > 0.5 ? STEEL : RED),
    }),
    ...[-0.6, -0.1, 0.36].flatMap((x) => tube({
      path: (v) => [x, -0.7 + v * 0.3, z * (1 - v * 0.15)], radius: () => 0.032,
      count: 1400, paint: () => DARK,
    })),
  ]));
}

function seat() {
  const slats = [-0.28, -0.14, 0, 0.14, 0.28].flatMap((z) => sheet({
    at: (u, v) => [mix(-0.82, 0.56, u), -0.37, z + (v - 0.5) * 0.12],
    count: 6400,
    paint: (u, v) => blend(DARK, WOOD, 0.75 + 0.25 * Math.sin(u * 40 + v * 7)),
  }));
  const rope = tube({
    path: (v) => [
      mix(0.62, 0.2, v), -0.3 + v * 0.42 - 0.12 * Math.sin(v * Math.PI),
      0.27 - v * 0.05,
    ],
    radius: () => 0.014, count: 1100, paint: () => SNOW,
  });
  return downhill([...slats, ...rope]);
}

// The passenger: the duck that hears every bug.
function duck() {
  const blob = (at, size, count, color, turn) => ball({
    at, size, turn, count, paint: () => color,
  });
  const eyes = [-1, 1].flatMap((s) => [
    ...blob([0.3, 0.3, s * 0.15], [0.05, 0.06, 0.04], 900, SNOW),
    ...blob([0.32, 0.3, s * 0.178], [0.032, 0.042, 0.022], 600, NIGHT),
  ]);
  return downhill([
    ...blob([-0.12, -0.1, 0], [0.42, 0.28, 0.3], 15000, DUCK),
    ...blob([-0.5, 0.08, 0], [0.16, 0.1, 0.14], 2600, DUCK, [0, 0, -0.7]),
    ...blob([-0.16, -0.06, 0.27], [0.23, 0.14, 0.07], 3600, [255, 190, 40]),
    ...blob([-0.16, -0.06, -0.27], [0.23, 0.14, 0.07], 3600, [255, 190, 40]),
    ...blob([0.18, 0.3, 0], [0.235, 0.225, 0.22], 11000, DUCK),
    ...blob([0.45, 0.24, 0], [0.13, 0.04, 0.12], 2400, BEAK),
    ...blob([0.42, 0.2, 0], [0.09, 0.03, 0.09], 1200, RED), ...eyes,
  ]);
}

function scarf() {
  const wool = (v) => (Math.floor(v * 14) % 2 ? RED : SNOW);
  const collar = tube({
    path: (v) => [0.14 + Math.cos(v * TAU) * 0.21, 0.12, Math.sin(v * TAU) * 0.22],
    radius: () => 0.055, count: 4600, paint: wool,
  });
  const flying = tube({
    path: (v) => [-0.06 - v * 0.6, 0.14 + v * 0.1, 0.16 + v * 0.1],
    radius: (v) => 0.05 + v * 0.01, count: 3600, paint: (v) => wool(v * 0.7),
  });
  return downhill([...collar, ...flying]);
}

// The wind moves the loose end more than the knot.
const flutter = (t) => ([x, y, z]) => {
  const loose = Math.max(0, -0.1 - x);
  return [x, y + Math.sin(x * 11 + t * TAU * 1.5) * loose * 0.24, z];
};

function hill() {
  return downhill(sheet({
    at: (u, v) => [
      mix(-1.9, 1.9, u), -0.76 + 0.03 * Math.sin(u * 14 + v * 5),
      mix(-1.1, 0.56, v),
    ],
    count: 40000, paint: (u, v) => blend(BLUE, SNOW, 0.3 + v * 0.6),
  }));
}

function trees() {
  const rng = random(31);
  return Array.from({ length: 9 }).flatMap((_, i) => {
    const [x, z] = [(i / 9) * GAP, -0.6 - rng() * 0.45];
    const tall = 0.7 + rng() * 0.5;
    return tube({
      path: (v) => [x, -0.76 + v * tall, z],
      radius: (v) => (1 - v) * tall * 0.23 * (1 - 0.45 * ((v * 5) % 1)) + 0.004,
      count: 3600, paint: (v) => ((v * 5) % 1 < 0.3 ? SNOW : PINE),
    });
  });
}

// The duck stays in the middle of the screen: what moves is the forest.
const pass = (t) => {
  const gone = travelled(t);
  return ([x, y, z]) => {
    const local = (((x - gone) % GAP) + GAP) % GAP;
    const along = local - GAP / 2;
    return [along * Math.cos(SLOPE), y - along * Math.sin(SLOPE), z];
  };
};

function spray(t) {
  const rng = random(37);
  const fast = t < 1.3 ? 1 : Math.max(0, Math.min(1, (t - START) / 5));
  const gone = travelled(t);
  const flakes = Array.from({ length: 420 }, (_, i) => {
    const [start, h, z] = [rng(), rng(), rng() - 0.5];
    const age = (start + (t / 20) * (26 + (i % 5))) % 1;
    const y = -0.72 + h * age * (0.9 - age * 0.5);
    const p = tip([-0.7 - age * 0.9, y, z * 0.8]);
    return { p, color: SNOW, glow: i < 420 * fast ? 1 - age * 0.7 : 0 };
  });
  const marks = Array.from({ length: 260 }, () => {
    const [x, z] = [rng() * GAP, mix(-0.5, 0.54, rng())];
    const at = (((x - gone) % GAP) + GAP) % GAP - GAP / 2;
    return { p: tip([at, -0.69, z]), color: BLUE, glow: 0.6 };
  });
  return [...flakes, ...marks].filter((q) => q.glow > 0.1);
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'sled.js', seconds: 20, seed: 18, burst: 1.3,
  parts: [
    { make: hill, at: 2.4 },
    { make: trees, at: 3.4, move: pass },
    { make: runners, at: 4.4 },
    { make: seat, at: 5.4 },
    { make: duck, at: 6.4, seconds: 1.8 },
    { make: scarf, at: 7.8, seconds: 1.2, move: flutter },
  ],
  after: [
    { at: START, fn: 'travelled' }, { at: 12.4, fn: 'pass' },
    { at: 15.6, fn: 'spray' },
  ],
  live: spray,
  texts: (t) => [
    { text: PUSH, y: 66, size: 40, alpha: fade(t, 2.6, 13) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 13.4, 19.6) },
    { text: WISH, y: 1190, size: 40, alpha: t < 1.3 ? 1 : fade(t, 11, 30) },
  ],
  camera: (t) => ({
    yaw: -0.24 + 0.2 * Math.sin((t / 20) * TAU), tilt: 0.12, y: -0.24, zoom: 0.94,
  }),
};
