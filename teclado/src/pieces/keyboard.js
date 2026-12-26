import { blend, mix, random, sheet, tube } from '../shapes.js';

// Change these lines and the keyboard is yours.
const COPY = 'Ctrl + C';
const PASTE = 'Ctrl + V, Ctrl + V, Ctrl + V';
const WISH = 'Mi teclado de trabajo';
const COPIES = [10]; // the seconds when each key goes down
const PASTES = [12.6, 14, 15.4];

const CREAM = [255, 244, 220];
const SAND = [206, 186, 160];
const RED = [236, 62, 78];
const WINE = [150, 30, 58];
const CASE = [92, 104, 156];
const DARK = [48, 54, 92];
const INK = [44, 40, 66];
const LIGHT = [110, 224, 255];
const PINK = [255, 110, 190];
const TAU = Math.PI * 2;

// Every letter is a small picture: # is ink.
const LETTERS = {
  C: [' #### ', '##  ##', '##    ', '##    ', '##  ##', ' #### '],
  V: [
    '##    ##', '##    ##', ' ##  ## ', ' ##  ## ', '  ####  ', '   ##   ',
  ],
  Ctrl: [
    ' ###  #      # ', '#   # #      # ', '#    ### # # # ',
    '#     #  ##  # ', '#   # #  #   # ', ' ###  ## #   ##',
  ],
};
const inked = (name, u, v) => {
  const rows = LETTERS[name];
  const [r, c] = [Math.floor(v * rows.length), Math.floor(u * rows[0].length)];
  return rows[r]?.[c] === '#';
};

// A box that gets narrower at the top, like a real key.
function box({ at: [x, y, z], size: [w, h, d], slim = 0, count, top, side }) {
  const wall = (n) => sheet({
    at: (u, v) => {
      const [a, b] = [w / 2 - v * slim, d / 2 - v * slim];
      const k = (u - 0.5) * 2;
      const [px, pz] = [[k * a, b], [k * a, -b], [a, k * b], [-a, k * b]][n];
      return [x + px, y + v * h, z + pz];
    },
    count: count / 5, paint: (u, v) => side(v),
  });
  const lid = sheet({
    at: (u, v) => [
      x + (u - 0.5) * (w - slim * 2), y + h - 0.02 * Math.sin(u * 3.14),
      z + (v - 0.5) * (d - slim * 2),
    ],
    count, paint: top,
  });
  return [...lid, ...[0, 1, 2, 3].flatMap(wall)];
}

function key(name, x, z, w, [face, shade, ink], room) {
  const top = (u, v) => {
    const [a, b] = [(u - 0.5) / room[0] + 0.5, (v - 0.5) / room[1] + 0.5];
    const hit = a >= 0 && a < 1 && b >= 0 && b < 1 && inked(name, a, b);
    return hit ? ink : face;
  };
  return box({
    at: [x, -0.12, z], size: [w, 0.36, 0.72], slim: 0.07, count: 20000 * w,
    top, side: (v) => blend(shade, face, v * 0.6),
  });
}

const C_KEY = [-0.42, -0.42];
const V_KEY = [0.42, -0.42];

function ctrl() {
  return key('Ctrl', 0, 0.42, 1.56, [RED, WINE, CREAM], [0.62, 0.56]);
}

function copy() {
  return key('C', ...C_KEY, 0.74, [CREAM, SAND, INK], [0.58, 0.62]);
}

function paste() {
  return key('V', ...V_KEY, 0.74, [CREAM, SAND, INK], [0.58, 0.62]);
}

function base() {
  const body = box({
    at: [0, -0.46, 0], size: [1.96, 0.3, 1.96], slim: 0.04, count: 30000,
    top: () => DARK, side: (v) => blend(DARK, CASE, 0.3 + v * 0.7),
  });
  const cable = tube({
    path: (v) => [0.3 * Math.sin(v * 5), -0.3 + v * 0.1, -1 - v * 0.9],
    radius: () => 0.045, count: 5000,
    paint: (v) => (Math.floor(v * 30) % 2 ? RED : CREAM),
  });
  return [...body, ...cable];
}

// A key goes down fast and comes back a bit slower.
const pressed = (t, times) => Math.max(0, ...times.map((at) => {
  const k = t - at;
  return k < 0 || k > 0.55 ? 0 : Math.min(1, k / 0.1, (0.55 - k) / 0.3);
}));
const press = (times) => (t) => {
  const down = pressed(t, times) * 0.17;
  return ([x, y, z]) => [x, y - down, z];
};

// Light runs around the case; every paste throws a ring of letters.
function glow(t) {
  const out = [];
  for (let i = 0; i < 1500; i += 1) {
    const k = i / 1500;
    const [side, f] = [Math.floor(k * 4), (k * 4) % 1];
    const [a, b] = [mix(-0.96, 0.96, f), 0.96];
    const [x, z] = [[a, b], [b, -a], [-a, -b], [-b, a]][side];
    const wave = 0.5 + 0.5 * Math.sin(k * TAU * 3 - (t / 20) * TAU * 8);
    out.push({ p: [x, -0.14, z], color: blend(LIGHT, PINK, wave), glow: 1 });
  }
  return t > 1.3 && t < 4 ? [] : [...out, ...rings(t)];
}

function rings(t) {
  const rng = random(53);
  const hits = [
    ...COPIES.map((at) => [at, C_KEY]), ...PASTES.map((at) => [at, V_KEY]),
  ];
  return hits.flatMap(([at, [x, z]]) => {
    const age = (t - at) / 1.1;
    if (age <= 0 || age >= 1) return [];
    return Array.from({ length: 260 }, () => {
      const [a, r, h] = [rng() * TAU, 0.4 + age * (0.3 + rng() * 0.5), rng()];
      const y = 0.2 + h * 3.4 * age * (1 - age * 0.7);
      const p = [x + Math.sin(a) * r, y * 0.8, z + Math.cos(a) * r];
      return { p, color: h > 0.5 ? LIGHT : PINK, glow: 1 - age };
    });
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'keyboard.js', seconds: 20, seed: 22, burst: 1.3,
  parts: [
    { make: base, at: 2.4, seconds: 1.8, then: 'box' },
    {
      make: ctrl, at: 4.4, seconds: 1.6, move: press([...COPIES, ...PASTES]),
      then: 'key',
    },
    { make: copy, at: 6.2, move: press(COPIES) },
    { make: paste, at: 7.6, move: press(PASTES) },
  ],
  after: [
    { at: 9.4, fn: 'press' }, { at: 12.4, fn: 'rings' }, { at: 17.6, fn: 'glow' },
  ],
  live: glow,
  texts: (t) => [
    { text: COPY, y: 66, size: 40, alpha: fade(t, 2.6, 12) },
    { text: PASTE, y: 66, size: 40, alpha: fade(t, 12.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 10.6, 30) },
  ],
  camera: (t) => ({
    yaw: 0.35 * Math.sin((t / 20) * TAU), tilt: 0.8, y: -0.06, zoom: 0.86,
  }),
};
