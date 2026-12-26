import { ball, blend, mix, random, sheet } from '../shapes.js';

// Change these lines and the clock is yours.
const TIMER = 'setTimeout(feliz2027, 10_000)';
const WISH = 'Feliz 2027';
const START = 9; // the second when the countdown starts
const TICK = 0.5;
const MIDNIGHT = START + 10 * TICK;

const NIGHT = [38, 44, 96];
const STONE = [128, 140, 214];
const CREAM = [255, 240, 206];
const GOLD = [255, 200, 84];
const ROSE = [255, 84, 140];
const TAU = Math.PI * 2;
const FACE = [0, 0.14, 0.64];
const RADIUS = 0.53;

// A walk around a square: u goes once around it.
const square = (u) => {
  const side = Math.floor(u * 4) % 4;
  const k = (u * 4) % 1 * 2 - 1;
  return [[k, 1], [1, -k], [-k, -1], [-1, k]][side];
};
const walls = (width, low, high) => (u, v) => {
  const [x, z] = square(u);
  const w = width(v);
  return [x * w, mix(low, high, v), z * w];
};

function tower() {
  const bricks = (u, v) => {
    const row = Math.floor(v * 22);
    const joint = (v * 22) % 1 < 0.2 || (u * 32 + row * 0.5) % 1 < 0.12;
    return joint ? NIGHT : blend(NIGHT, STONE, 0.75);
  };
  const body = sheet({
    at: walls(() => 0.62, -0.94, 0.76), count: 52000, paint: bricks,
  });
  const ledge = (y) => sheet({
    at: walls(() => 0.7, y, y + 0.08), count: 7000, paint: () => GOLD,
  });
  return [...body, ...ledge(0.74), ...ledge(-0.52), ...ledge(-0.98)];
}

function roof() {
  const tiles = (u, v) => blend(ROSE, NIGHT, (v * 9) % 1 * 0.8);
  const slope = walls((v) => 0.7 * (1 - v) ** 1.25, 0.82, 1.36);
  const top = { at: [0, 1.4, 0], size: [0.06, 0.06, 0.06], count: 2500 };
  return [
    ...sheet({ at: slope, count: 24000, paint: tiles }),
    ...ball({ ...top, paint: () => GOLD }),
  ];
}

// A point of the face: angle from twelve o'clock, distance, height.
const on = (a, r, z = 0) => [
  FACE[0] + Math.sin(a) * r, FACE[1] + Math.cos(a) * r, FACE[2] + z,
];

function face() {
  const disc = sheet({
    at: (u, v) => on(u * TAU, Math.sqrt(v) * RADIUS), count: 20000,
    paint: () => blend(NIGHT, STONE, 0.12),
  });
  const rim = sheet({
    at: (u, v) => on(u * TAU, RADIUS + v * 0.07, 0.05), count: 9000,
    paint: () => GOLD, glow: 0.85,
  });
  return [...disc, ...rim];
}

// Twelve hours: the four main ones are longer.
function hours() {
  return Array.from({ length: 12 }).flatMap((_, i) => {
    const [long, wide] = i % 3 ? [0.07, 0.03] : [0.13, 0.05];
    return sheet({
      count: 700, paint: () => CREAM, glow: 0.9,
      at: (u, v) => {
        const [x, y] = [(u - 0.5) * wide, RADIUS - 0.04 - v * long];
        const a = (i / 12) * TAU;
        return on(a + Math.atan2(x, y), Math.hypot(x, y), 0.04);
      },
    });
  });
}

const hand = (long, wide, z, color) => sheet({
  count: 5000, paint: () => color, glow: 1,
  at: (u, v) => {
    const x = (u - 0.5) * wide * (1 - v * 0.6);
    return [FACE[0] + x, FACE[1] + mix(-0.06, long, v), FACE[2] + z];
  },
});

// At midnight both hands look up.
function hands() {
  return [...hand(0.27, 0.1, 0.07, CREAM), ...hand(0.4, 0.06, 0.08, CREAM)];
}

function second() {
  return hand(0.44, 0.03, 0.1, ROSE);
}

// Steps left: ten, nine... The red hand moves once per step.
const left = (t) =>
  Math.max(0, Math.min(10, 10 - Math.floor((t - START) / TICK)));

const sweep = (t) => {
  const a = t < 2.3 ? 0 : (-left(t) / 60) * TAU;
  const [s, c] = [Math.sin(a), Math.cos(a)];
  return ([x, y, z]) => {
    const h = y - FACE[1];
    return [x * c + h * s, FACE[1] + h * c - x * s, z];
  };
};

// Each step leaves the clock as a ring of light; then, confetti.
function party(t) {
  const out = [];
  for (let i = 0; i <= 10; i += 1) {
    const age = t - START - i * TICK;
    if (age <= 0 || age >= 1) continue;
    for (let k = 0; k < 260; k += 1) {
      const p = on((k / 260) * TAU, RADIUS + 0.08 + age * 0.75, 0.06);
      out.push({ p, color: i === 10 ? ROSE : GOLD, glow: 1 - age });
    }
  }
  const rng = random(27);
  for (let i = 0; i < 420; i += 1) {
    const [a, speed, wait] = [rng() * TAU, 0.5 + rng(), rng() * 1.6];
    const color = [GOLD, ROSE, CREAM, STONE][i % 4];
    const age = t - MIDNIGHT - wait;
    if (age <= 0 || age > 4) continue;
    const r = 0.2 + speed * (1 - Math.exp(-age * 1.6));
    const y = 1.3 + age * 0.5 * speed - age * age * 0.27;
    const p = [Math.sin(a + age * 0.4) * r, y, Math.cos(a) * r];
    out.push({ p, color, glow: Math.min(1, (19.7 - t) * 2) });
  }
  return out.filter((q) => q.glow > 0.03);
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'midnight.js', seconds: 20, seed: 31, burst: 1.3,
  parts: [
    { make: tower, at: 2.4, seconds: 1.8 },
    { make: roof, at: 4 },
    { make: face, at: 5.2, seconds: 1.2 },
    { make: hours, at: 6.2, seconds: 1.2 },
    { make: hands, at: 7, seconds: 1 },
    { make: second, at: 7.8, seconds: 1, move: sweep },
  ],
  after: [{ at: START, fn: 'party' }],
  live: party,
  texts: (t) => [
    { text: TIMER, y: 66, size: 40, alpha: fade(t, 2.6, START) },
    {
      text: `${Math.max(1, left(t))}`, y: 70, size: 64,
      alpha: t < START || t >= MIDNIGHT ? 0 : 1,
    },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, MIDNIGHT, 30) },
  ],
  camera: (t) => ({
    yaw: 0.5 * Math.sin((t / 20) * TAU + 0.5), tilt: 0.1, y: 0.1, zoom: 0.82,
  }),
};
