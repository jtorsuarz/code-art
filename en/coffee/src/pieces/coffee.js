import { ball, blend, mix, random, sheet, smooth, tube } from '../shapes.js';

// Change these lines and the coffee is yours.
const LOOP = 'while (sleepy > 0) drink()';
const CLOSING = 'mug = refill(mug)';
const WISH = "I don't compile without coffee";
const SIP = 9; // the second of the first sip
const REFILL = 15.4;

const CLAY = [92, 118, 246];
const LIGHT = [150, 176, 255];
const CREAM = [255, 236, 204];
const COFFEE = [132, 74, 36];
const FOAM = [226, 164, 96];
const STEAM = [214, 226, 255];
const BEAN = [150, 84, 44];
const TAU = Math.PI * 2;
const [LOW, HIGH] = [-0.78, 0.4];
const FULL = 0.26; // where the coffee reaches when the mug is full

const spin = (u, r, y) => [Math.sin(u * TAU) * r, y, Math.cos(u * TAU) * r];
const wide = (y) => 0.6 - 0.16 * (1 - smooth(LOW, LOW + 0.3, y));

// Two angle brackets and a slash, painted on the front of the mug.
const mark = (u, v) => {
  const [x, y] = [(((u + 0.5) % 1) - 0.5) * 9, (v - 0.5) * 2.7];
  const arrow = Math.abs(Math.abs(x) - 1 + Math.abs(y) * 0.8) < 0.13;
  const slash = Math.abs(x - y * 0.42) < 0.11;
  return Math.abs(y) < 0.42 && (arrow || slash);
};

function mug() {
  const wall = (gap) => (u, v) => {
    const y = mix(LOW, HIGH, v);
    return spin(u, wide(y) - gap, y);
  };
  const glaze = (u, v) => (mark(u, v) ? CREAM : blend(CLAY, LIGHT, v * 0.6));
  return [
    ...sheet({ at: wall(0), count: 42000, paint: glaze })
      .map((q) => (q.color === CREAM ? { ...q, glow: 0.95 } : q)),
    ...sheet({ at: wall(0.05), count: 16000, paint: () => LIGHT }),
    ...sheet({
      at: (u, v) => spin(u, 0.55 + v * 0.05, HIGH + 0.02 * Math.sin(v * Math.PI)),
      count: 5000, paint: () => CREAM,
    }),
  ];
}

function handle() {
  return tube({
    path: (v) => {
      const a = mix(-1.35, 1.35, v);
      return [0.56 + Math.cos(a) * 0.36, -0.16 + Math.sin(a) * 0.36, 0];
    },
    radius: () => 0.07, count: 9000,
    paint: (v, u) => blend(CLAY, LIGHT, u),
  });
}

function saucer() {
  return sheet({
    at: (u, v) => spin(u, 0.3 + v * 0.72, LOW - 0.04 + v ** 3 * 0.12),
    count: 20000, paint: (u, v) => (v > 0.94 ? CREAM : blend(CLAY, LIGHT, v)),
  });
}

function coffee() {
  return sheet({
    at: (u, v) => spin(u, Math.sqrt(v) * 0.545, FULL),
    count: 16000,
    paint: (u, v) => {
      const swirl = Math.sin(u * TAU * 2 + Math.sqrt(v) * 16);
      return blend(COFFEE, FOAM, v > 0.86 || swirl > 0.55 ? 1 : 0.15);
    },
  });
}

function beans() {
  const crease = (x) => (Math.abs(x) < 0.16 ? COFFEE : BEAN);
  return [[-0.86, 0.42, 0.5], [0.72, 0.62, 2], [-0.62, 0.76, 1.2]]
    .flatMap(([x, z, turn]) => ball({
      at: [x, LOW + 0.12, z], size: [0.075, 0.055, 0.11], turn: [0, turn, 0],
      count: 1800, paint: crease,
    }));
}

// Four sips, one per lap of the loop. Then somebody fills it again.
const drunk = (t) => {
  let sips = 0;
  for (let from = SIP; from < 14; from += 1.5) sips += smooth(from, from + 0.7, t);
  return (sips / 4) * (1 - smooth(REFILL, 17.4, t));
};
const lower = (t) => {
  const down = drunk(t) * 0.84;
  return ([x, y, z]) => {
    const k = (wide(y - down) - 0.055) / 0.545;
    return [x * k, y - down, z * k];
  };
};

// Steam: every letter climbs its own wave and fades.
function steam(t) {
  const rng = random(12);
  const out = [];
  if (t > 1.3 && t < 7.8) return out;
  const hot = 1 - drunk(t) * 0.75;
  for (let i = 0; i < 1500; i += 1) {
    const [start, side, z] = [rng(), rng() - 0.5, rng() * 0.3 - 0.15];
    const lane = (i % 3) - 1;
    const age = (start + (t / 20) * 3) % 1;
    const bend = Math.sin(age * 7 + lane * 2 - (t / 20) * TAU * 4) * 0.13 * age;
    const x = lane * 0.24 + bend + side * (0.05 + age * 0.13);
    const glow = Math.sin(age * Math.PI) ** 0.8 * 0.75 * hot;
    const p = [x, HIGH - 0.1 + age * 1.05, z];
    if (glow > 0.14) out.push({ p, color: STEAM, glow });
  }
  if (t > REFILL && t < 17.4) out.push(...pour(t, rng));
  return out;
}

function pour(t, rng) {
  return Array.from({ length: 700 }, () => {
    const [y, a, r] = [rng(), rng() * TAU, 0.035 + rng() * 0.012];
    const top = mix(1.5, FULL - 0.8 * drunk(t), y);
    const p = [Math.sin(a) * r, top, 0.12 + Math.cos(a) * r];
    return { p, color: Math.sin(y * 30 + t * 30) > 0.4 ? FOAM : BEAN, glow: 1 };
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'coffee.js', seconds: 20, seed: 9, burst: 1.3,
  parts: [
    { make: saucer, at: 2.4 },
    { make: mug, at: 3.6, seconds: 1.8, then: 'mark' },
    { make: handle, at: 5.4 },
    { make: coffee, at: 6.4, move: lower },
    { make: beans, at: 7.4 },
  ],
  after: [
    { at: 7.8, fn: 'steam' }, { at: SIP, fn: 'drunk' }, { at: REFILL, fn: 'pour' },
  ],
  live: steam,
  texts: (t) => [
    { text: LOOP, y: 66, size: 40, alpha: fade(t, 2.6, REFILL - 0.2) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, REFILL + 0.2, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, SIP, 30) },
  ],
  camera: (t) => ({
    yaw: -0.1 + 0.3 * Math.sin((t / 20) * TAU), tilt: 0.5, y: 0.02, zoom: 0.84,
  }),
};
