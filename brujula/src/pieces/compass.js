import { ball, blend, mix, random, sheet, smooth, tube } from '../shapes.js';

// Change these lines and the compass is yours.
const RULE = '(destino - rumbo + 540) % 360 - 180';
const CLOSING = 'De 320° a 40°: gira 80°, no 280°';
const WISH = 'Siempre por el lado corto';
const FROM = 320;
const TO = 40;

const GOLD = [255, 196, 84];
const BRONZE = [160, 92, 48];
const CREAM = [255, 244, 218];
const SAND = [226, 200, 160];
const INK = [60, 48, 84];
const RED = [236, 50, 66];
const STEEL = [150, 170, 214];
const CYAN = [90, 240, 230];
const TAU = Math.PI * 2;
const R = 0.92;

// Degrees of a compass: 0 is up and they grow to the right.
const place = (deg, r, z) => {
  const a = (deg / 360) * TAU;
  return [Math.sin(a) * r, Math.cos(a) * r, z];
};

// The short way round: from -180 to 180 degrees.
const shortest = (from, to) => ((to - from + 540) % 360) - 180;

// Every letter is a small picture: # is ink.
const LETTERS = {
  N: ['#   #', '##  #', '# # #', '#  ##', '#   #'],
  E: ['#####', '#    ', '###  ', '#    ', '#####'],
  S: [' ####', '#    ', ' ### ', '    #', '#### '],
  O: [' ### ', '#   #', '#   #', '#   #', ' ### '],
};
const letterAt = (x, y) => ['N', 'E', 'S', 'O'].find((name, i) => {
  const [cx, cy] = place(i * 90, 0.56, 0);
  const [u, v] = [(x - cx) / 0.22 + 0.5, (cy - y) / 0.22 + 0.5];
  if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
  return LETTERS[name][Math.floor(v * 5)][Math.floor(u * 5)] === '#';
});

function dial() {
  return sheet({
    at: (u, v) => place(u * 360, Math.sqrt(v) * R, 0), count: 52000,
    paint: (u, v) => {
      const [r, deg] = [Math.sqrt(v), u * 360];
      const [x, y] = place(deg, r * R, 0);
      const name = letterAt(x, y);
      if (name) return name === 'N' ? RED : INK;
      const off = (step) => Math.abs(((deg + step / 2) % step) - step / 2);
      if (r > 0.86 && off(10) < 1) return INK;
      if (r > 0.78 && off(30) < 1.6) return INK;
      return blend(CREAM, SAND, r * r);
    },
  });
}

function rim() {
  const ring = (r, z, thick, count) => tube({
    path: (v) => place(v * 360, r, z), radius: () => thick, count,
    paint: (v, u) => blend(BRONZE, GOLD, 0.6 + 0.4 * Math.sin(u * TAU)),
  });
  const wall = sheet({
    at: (u, v) => place(u * 360, R + 0.05, mix(-0.2, 0.06, v)), count: 12000,
    paint: () => BRONZE,
  });
  return [...ring(R + 0.05, 0.06, 0.07, 18000), ...wall];
}

function crown() {
  const knob = tube({
    path: (v) => [0, R + 0.08 + v * 0.13, 0], radius: () => 0.075, count: 2400,
    paint: (v, u) => ((u * 14) % 1 < 0.4 ? BRONZE : GOLD),
  });
  const loop = tube({
    path: (v) => {
      const [x, y] = place(v * 360, 0.125, 0);
      return [x, R + 0.31 + y, 0];
    },
    radius: () => 0.025, count: 2600, paint: () => GOLD,
  });
  return [...knob, ...loop];
}

function needle() {
  const half = (s, light) => sheet({
    at: (u, v) => {
      const wide = 0.1 * (1 - v);
      const ridge = 0.05 * (1 - Math.abs(u - 0.5) * 2) * (1 - v);
      return [(u - 0.5) * 2 * wide, s * v * 0.72, 0.1 + ridge];
    },
    count: 5200, paint: () => light,
  });
  const pin = ball({
    at: [0, 0, 0.14], size: [0.065, 0.065, 0.05], count: 1400, paint: () => GOLD,
  });
  return [...half(1, RED), ...half(-1, STEEL), ...pin];
}

// There and back, always by the short side, with a small wobble at the end.
const LEGS = [[11, FROM, TO], [15.4, TO, FROM]];
const heading = (t) => LEGS.reduce((deg, [at, from, to]) => {
  const age = t - at;
  if (age < 0) return deg;
  const swing = 9 * Math.exp(-age * 1.6) * smooth(0, 1, age);
  const turn = shortest(from, to) * smooth(0, 1.3, age);
  return deg + turn + swing * Math.sin(age * 7);
}, FROM);

const aim = (t) => ({
  at: [0, 0, 0], turn: [0, 0, (-heading(t) / 360) * TAU],
});

// The short way shines; the long way is only a line of dots.
function ways(t) {
  if (t < 9.8 || t > 19.2) return [];
  const on = smooth(9.8, 10.6, t) - smooth(18.4, 19.2, t);
  const rng = random(33);
  const turn = shortest(FROM, TO);
  const short = Array.from({ length: 2600 }, (_, i) => {
    const deg = FROM + (i / 2600) * turn * on;
    const p = place(deg, 0.76 + (rng() - 0.5) * 0.045, 0.05);
    return { p, color: CYAN, glow: 1 };
  });
  const long = Array.from({ length: 1400 }, (_, i) => {
    const step = Math.floor(i / 50) / 28;
    const p = place(TO + 8 + step * (360 - turn - 8) * on, 0.76, 0.05);
    const near = [p[0] + (rng() - 0.5) * 0.03, p[1] + (rng() - 0.5) * 0.03, p[2]];
    return { p: near, color: RED, glow: 0.8 };
  });
  const ends = [FROM, TO].flatMap((deg) => Array.from({ length: 260 }, () => {
    const [x, y] = place(deg, 0.76, 0);
    const [a, r] = [rng() * TAU, Math.sqrt(rng()) * 0.06];
    const p = [x + Math.cos(a) * r, y + Math.sin(a) * r, 0.07];
    return { p, color: CYAN, glow: on };
  }));
  return [...short, ...long, ...ends];
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'compass.js', seconds: 20, seed: 30, burst: 1.3,
  parts: [
    { make: rim, at: 2.4, seconds: 1.8 },
    { make: crown, at: 4.2, seconds: 1.2 },
    { make: dial, at: 5.4, seconds: 2, then: 'letterAt' },
    { make: needle, at: 7.8, spin: aim },
  ],
  after: [
    { at: 9.6, fn: 'shortest' }, { at: 12, fn: 'heading' }, { at: 15, fn: 'ways' },
  ],
  live: ways,
  texts: (t) => [
    { text: RULE, y: 66, size: 40, alpha: fade(t, 2.6, 12.4) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 12.8, 19.6) },
    { text: WISH, y: 1190, size: 44, alpha: t < 1.3 ? 1 : fade(t, 11, 30) },
  ],
  camera: (t) => ({
    yaw: 0.34 * Math.sin((t / 20) * TAU), tilt: 0.3, y: 0.13, zoom: 0.86,
  }),
};
