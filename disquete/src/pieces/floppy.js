import { blend, mix, random, sheet, smooth } from '../shapes.js';

// Change these lines and the floppy disk is yours.
const SAVE = "disco.guardar('final_v2')";
const CLOSING = '1.44 MB // y cabía todo';
const WISH = 'El icono de guardar, en 3D';

const BLUE = [62, 104, 232];
const NAVY = [30, 48, 140];
const METAL = [206, 216, 236];
const SHADE = [120, 134, 168];
const PAPER = [255, 248, 228];
const INK = [54, 44, 90];
const RED = [240, 74, 90];
const FILM = [96, 62, 60];
const LIGHT = [120, 230, 255];
const TAU = Math.PI * 2;
const SIDE = 0.86; // half of the side of the disk
const THICK = 0.075;

// Every letter is a small picture: # is ink.
const LETTERS = {
  F: ['#####', '#    ', '###  ', '#    ', '#    '],
  I: ['#####', '  #  ', '  #  ', '  #  ', '#####'],
  N: ['#   #', '##  #', '# # #', '#  ##', '#   #'],
  A: [' ### ', '#   #', '#####', '#   #', '#   #'],
  L: ['#    ', '#    ', '#    ', '#    ', '#####'],
  V: ['#   #', '#   #', '#   #', ' # # ', '  #  '],
  2: ['#### ', '    #', ' ### ', '#    ', '#####'],
};
const written = (word, u, v) => {
  if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
  const col = Math.floor(u * (word.length * 6 - 1));
  const letter = LETTERS[word[Math.floor(col / 6)]];
  return letter?.[Math.floor(v * 5)]?.[col % 6] === '#';
};

// The top right corner is cut, so it only goes in one way.
const kept = ({ p: [x, y] }) => x + y < SIDE * 2 - 0.16;
const slot = (x, y) => Math.abs(x + 0.02) < 0.13 && y > 0.36 && y < 0.78;

function shell() {
  const face = (s) => sheet({
    at: (u, v) => [mix(-SIDE, SIDE, u), mix(-SIDE, SIDE, v), s * THICK],
    count: 34000,
    paint: (u, v) => {
      const [x, y] = [mix(-SIDE, SIDE, u), mix(-SIDE, SIDE, v)];
      if (slot(x, y)) return FILM;
      const rim = SIDE - Math.max(Math.abs(x), Math.abs(y)) < 0.05;
      return rim ? NAVY : BLUE;
    },
  }).filter(kept);
  const edge = (n) => sheet({
    at: (u, v) => {
      const [k, z] = [mix(-SIDE, SIDE, u), mix(-THICK, THICK, v)];
      return [[k, SIDE, z], [k, -SIDE, z], [SIDE, k, z], [-SIDE, k, z]][n];
    },
    count: 2600, paint: () => NAVY,
  }).filter(kept);
  return [...face(1), ...face(-1), ...[0, 1, 2, 3].flatMap(edge)];
}

function label() {
  const [w, h] = [1.3, 0.86];
  return sheet({
    at: (u, v) => [(u - 0.5) * w, 0.12 - v * h, THICK + 0.012], count: 24000,
    paint: (u, v) => {
      if (v < 0.14) return RED;
      const first = written('FINAL', (u - 0.1) / 0.8, (v - 0.24) / 0.3);
      const second = written('V2', (u - 0.1) / 0.29, (v - 0.62) / 0.3);
      return first || second ? INK : PAPER;
    },
  });
}

// The metal cover has a window: when it slides, the film shows through it.
function shutter() {
  const plate = (s) => sheet({
    at: (u, v) => [mix(-0.42, 0.42, u), mix(0.3, SIDE + 0.004, v),
      s * (THICK + 0.02)],
    count: 11000,
    paint: (u) => blend(SHADE, METAL, 0.6 + 0.4 * Math.sin(u * 40)),
  }).filter(({ p: [x, y] }) => Math.abs(x - 0.22) > 0.11 || y < 0.38 || y > 0.76);
  return [...plate(1), ...plate(-1)];
}

function hub() {
  return sheet({
    at: (u, v) => {
      const [r, a] = [Math.sqrt(v) * 0.3, u * TAU];
      return [Math.sin(a) * r, -0.12 + Math.cos(a) * r, -THICK - 0.014];
    },
    count: 7000,
    paint: (u, v) => {
      const pin = v < 0.06 || (Math.abs(u - 0.2) < 0.05 && v > 0.3 && v < 0.6);
      return pin ? NAVY : blend(SHADE, METAL, 0.5 + 0.5 * v);
    },
  });
}

const opened = (t) => smooth(10, 10.8, t) - smooth(17.4, 18.2, t);
const slide = (t) => {
  const far = opened(t) * -0.24;
  return ([x, y, z]) => [x + far, y, z];
};

// Bits fall into the top edge while it saves, and a bar fills up.
function saving(t) {
  const on = opened(t);
  const rng = random(24);
  const bits = Array.from({ length: 900 }, (_, i) => {
    const [start, a, r] = [rng(), rng() * TAU, 0.2 + rng() * 0.7];
    const age = (start + (t / 20) * (12 + (i % 5))) % 1;
    const wide = r * (1 - age) ** 1.5;
    const p = [Math.cos(a) * wide, SIDE + (1 - age) * 0.3, Math.sin(a) * wide];
    return { p, color: i % 3 ? LIGHT : PAPER, glow: on * (0.4 + 0.6 * age) };
  }).filter((q) => q.glow > 0.1);
  return [...bits, ...bar(t)];
}

function bar(t) {
  if (t < 10.4 || t > 19.4) return [];
  const full = smooth(10.6, 17, t);
  return Array.from({ length: 1500 }, (_, i) => {
    const [k, row] = [Math.floor(i / 5) / 300, (i % 5) - 2];
    const p = [mix(-0.8, 0.8, k), -1.06 + row * 0.018, 0.5];
    const done = k <= full;
    return { p, color: done ? LIGHT : NAVY, glow: done ? 1 : 0.5, still: true };
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'floppy.js', seconds: 20, seed: 24, burst: 1.3,
  parts: [
    { make: shell, at: 2.4, seconds: 2, then: 'slot' },
    { make: hub, at: 4.6 },
    { make: shutter, at: 6, move: slide },
    { make: label, at: 7.6, then: 'written' },
  ],
  after: [
    { at: 10, fn: 'slide' }, { at: 12, fn: 'saving' }, { at: 15.4, fn: 'bar' },
  ],
  live: saving,
  texts: (t) => [
    { text: SAVE, y: 66, size: 40, alpha: fade(t, 2.6, 14) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 14.4, 19.6) },
    { text: WISH, y: 1190, size: 40, alpha: t < 1.3 ? 1 : fade(t, 10, 30) },
  ],
  camera: (t) => ({
    yaw: -0.38 + 0.12 * Math.sin((t / 20) * TAU) + TAU * smooth(11, 17.4, t),
    tilt: 0.16, y: -0.02, zoom: 0.98,
  }),
};
