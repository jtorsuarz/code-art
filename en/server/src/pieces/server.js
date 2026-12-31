import { blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the server is yours.
const RULE = 'if (works) return;';
const CLOSING = '// it fixed itself';
const WISH = 'If it works, hands off';
const ALARM = [11, 14.6]; // the seconds when one unit complains

const STEEL = [126, 142, 186];
const DARK = [38, 44, 78];
const NIGHT = [22, 26, 50];
const PAPER = [255, 226, 110];
const INK = [120, 40, 60];
const GREEN = [90, 255, 150];
const RED = [255, 70, 80];
const BLUE = [100, 200, 255];
const UNITS = 6;
const TALL = 0.27;
const FLOOR = -0.95;
const FRONT = 0.46;

// Every letter is a small picture: # is ink.
const LETTERS = {
  N: ['#   #', '##  #', '# # #', '#  ##', '#   #'],
  O: [' ### ', '#   #', '#   #', '#   #', ' ### '],
  H: ['#   #', '#   #', '#####', '#   #', '#   #'],
  D: ['#### ', '#   #', '#   #', '#   #', '#### '],
  S: [' ####', '#    ', ' ### ', '    #', '#### '],
  A: [' ### ', '#   #', '#####', '#   #', '#   #'],
  F: ['#####', '#    ', '###  ', '#    ', '#    '],
};
const written = (word, u, v) => {
  const col = Math.floor(u * (word.length * 6 - 1));
  const letter = LETTERS[word[Math.floor(col / 6)]];
  return letter?.[Math.floor(v * 5)]?.[col % 6] === '#';
};

// A box with its own paint for the front: x and y go from 0 to 1.
function box([x, y, z], [w, h, d], count, front, side) {
  const wall = (at, share, paint) =>
    sheet({ at, count: Math.round(count * share), paint });
  return [
    ...wall((u, v) => [x + (u - 0.5) * w, y + v * h, z + d / 2], 0.5, front),
    ...wall((u, v) => [x - w / 2, y + v * h, z + (u - 0.5) * d], 0.2, side),
    ...wall((u, v) => [x + w / 2, y + v * h, z + (u - 0.5) * d], 0.2, side),
    ...wall((u, v) => [x + (u - 0.5) * w, y + h, z + (v - 0.5) * d], 0.1, side),
  ];
}

function rack() {
  const post = (x, z) => box([x, FLOOR - 0.06, z], [0.09, 1.82, 0.09], 5000,
    () => STEEL, () => STEEL);
  const lid = (y) => box([0, y, 0], [1.5, 0.08, 1.04], 12000,
    () => STEEL, () => blend(DARK, STEEL, 0.7));
  return [
    ...post(-0.7, FRONT), ...post(0.7, FRONT), ...post(-0.7, -FRONT),
    ...post(0.7, -FRONT), ...lid(FLOOR - 0.12), ...lid(FLOOR + 1.72),
  ];
}

// One unit: a grille on the right, and room for the lights on the left.
function units() {
  return Array.from({ length: UNITS }).flatMap((_, i) => {
    const face = (u, v) => {
      const edge = Math.min(v, 1 - v) < 0.12 || Math.min(u, 1 - u) < 0.02;
      const hole = u > 0.42 && (u * 26) % 1 < 0.45 && v > 0.25 && v < 0.75;
      if (edge) return STEEL;
      return hole ? NIGHT : blend(DARK, STEEL, 0.35);
    };
    return box([0, FLOOR + 0.02 + i * (TALL + 0.012), 0], [1.3, TALL, 0.9],
      11000, face, () => blend(NIGHT, DARK, 0.8));
  });
}

function note() {
  const paint = (u, v) => {
    const [word, left, wide] = v < 0.5 ? ['HANDS', 0.1, 0.8] : ['OFF', 0.25, 0.5];
    const [a, b] = [(u - left) / wide, (((v * 2) % 1) - 0.18) / 0.64];
    const ink = a >= 0 && a < 1 && b >= 0 && b < 1 && written(word, a, b);
    return ink ? INK : PAPER;
  };
  return sheet({
    at: (u, v) => {
      const [x, y] = [(u - 0.5) * 0.86, (0.5 - v) * 0.62];
      const curl = 0.07 * v * v;
      return [0.16 + x + y * 0.07, -0.08 + y - x * 0.07, FRONT + 0.09 + curl];
    },
    count: 16000, paint, glow: 0.85,
  });
}

const wire = (n) => (v) => {
  const s = n % 2 ? 1 : -1;
  const out = 0.72 + 0.32 * Math.sin(v * 3.14) + n * 0.02;
  const y = mix(0.6 - n * 0.12, FLOOR + 0.12, v);
  return [s * out, y, 0.1 + 0.3 * Math.sin(v * 5 + n)];
};

function cables() {
  return [0, 1, 2, 3].flatMap((n) => tube({
    path: wire(n), radius: () => 0.026, count: 3000,
    paint: () => [BLUE, RED, GREEN, PAPER][n],
  }));
}

// Every light blinks at its own pace; the alarm turns one unit red.
function lights(t) {
  if (t > 1.3 && t < 9.4) return [];
  const rng = random(23);
  const alarm = t > ALARM[0] && t < ALARM[1];
  const leds = Array.from({ length: UNITS * 6 }).flatMap((_, n) => {
    const [unit, col] = [Math.floor(n / 6), n % 6];
    const [pace, start] = [4 + Math.floor(rng() * 16), rng()];
    const on = ((t / 20) * pace * 4 + start) % 1 < 0.65;
    const bad = alarm && unit === UNITS - 1;
    const color = bad ? RED : [GREEN, GREEN, BLUE][col % 3];
    const glow = bad ? 0.5 + 0.5 * Math.sin(t * 12) : 0.25 + 0.75 * on;
    const x = -0.56 + col * 0.08;
    const y = FLOOR + 0.155 + unit * (TALL + 0.012);
    return Array.from({ length: 24 }, (_x, i) => ({
      p: [x + ((i % 6) - 2.5) * 0.009, y + (Math.floor(i / 6) - 1.5) * 0.02,
        FRONT + 0.01],
      color, glow: Math.max(0.15, glow),
    }));
  });
  return [...leds, ...packets(t)];
}

// Small lights that travel along the cables.
function packets(t) {
  return Array.from({ length: 16 }).flatMap((_, i) => {
    const v = (i / 4 + (t / 20) * (6 + (i % 4))) % 1;
    const [x, y, z] = wire(i % 4)(v);
    return Array.from({ length: 30 }, (_x, k) => {
      const a = k * 2.4;
      const r = 0.045 * Math.sqrt(k / 30);
      const p = [x + Math.cos(a) * r, y + Math.sin(a) * r, z + 0.04];
      return { p, color: [255, 255, 255], glow: 1 };
    });
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'server.js', seconds: 20, seed: 23, burst: 1.3,
  parts: [
    { make: rack, at: 2.4, then: 'box' },
    { make: units, at: 4, seconds: 2.4 },
    { make: cables, at: 6.4 },
    { make: note, at: 7.8, then: 'written' },
  ],
  after: [{ at: 9.6, fn: 'lights' }, { at: 15.6, fn: 'packets' }],
  live: lights,
  texts: (t) => [
    { text: RULE, y: 66, size: 40, alpha: fade(t, 2.6, 14.2) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 14.6, 19.6) },
    { text: WISH, y: 1190, size: 44, alpha: t < 1.3 ? 1 : fade(t, 10, 30) },
  ],
  camera: (t) => ({
    yaw: -0.3 + 0.2 * Math.sin((t / 20) * Math.PI * 2), tilt: 0.14, y: -0.12,
    zoom: 0.92,
  }),
};
