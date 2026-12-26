import { ball, blend, mix, random, sheet, smooth, tube } from '../shapes.js';

// Change these lines and the windmill is yours.
const TURN = 'aspas.girar(viento)';
const CLOSING = 'molino instanceof Gigante // false';
const WISH = 'No son gigantes, son molinos';

const LIME = [255, 248, 232];
const STONE = [206, 190, 176];
const SLATE = [86, 92, 142];
const NIGHT = [50, 50, 96];
const WOOD = [150, 88, 56];
const BARK = [96, 54, 46];
const CLOTH = [255, 226, 170];
const WHEAT = [236, 184, 84];
const EARTH = [170, 96, 60];
const BLUE = [70, 130, 220];
const WIND = [170, 220, 255];
const TAU = Math.PI * 2;
const FLOOR = -1.02;
const HUB = [0, 0.4, 0.56];

function hill() {
  return sheet({
    at: (u, v) => {
      const [r, a] = [Math.sqrt(v) * 1.16, u * TAU];
      const y = FLOOR - 0.16 * v + 0.02 * Math.sin(a * 5) * v;
      return [Math.sin(a) * r, y, Math.cos(a) * r];
    },
    count: 32000,
    paint: (u, v) => {
      const row = Math.sin(Math.sqrt(v) * 46) > 0.2;
      return blend(row ? WHEAT : EARTH, EARTH, v * 0.4);
    },
  });
}

// White walls, a blue band, a door and two small windows.
function tower() {
  const front = (u, v, y, w, h) => Math.abs(u - 0.5) < w && Math.abs(v - y) < h;
  return tube({
    path: (v) => [0, mix(FLOOR, 0.3, v), 0], radius: (v) => 0.5 - v * 0.1,
    count: 36000,
    paint: (v, u) => {
      if (v < 0.07) return BLUE;
      if (front(u, v, 0.2, 0.05, 0.13)) return WOOD;
      if (front(u, v, 0.58, 0.028, 0.045)) return NIGHT;
      if (front(u - 0.17, v, 0.44, 0.028, 0.045)) return NIGHT;
      const mark = Math.sin(u * 70 + Math.floor(v * 16) * 2) * Math.sin(v * 100);
      return mark > 0.75 ? STONE : LIME;
    },
  });
}

function roof() {
  const cone = tube({
    path: (v) => [0, mix(0.28, 0.86, v), 0], radius: (v) => 0.48 * (1 - v) + 0.004,
    count: 15000,
    paint: (v) => blend(NIGHT, SLATE, (v * 9) % 1 < 0.25 ? 0.2 : 1),
  });
  const axle = tube({
    path: (v) => [HUB[0], HUB[1], mix(0.2, HUB[2] + 0.04, v)],
    radius: () => 0.06, count: 2000, paint: () => BARK,
  });
  return [...cone, ...axle];
}

// One sail is a pole, a ladder of sticks and a cloth behind them.
function sail(n) {
  const a = (n / 4) * TAU + 0.5;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const place = (r, side, z) =>
    [HUB[0] + c * r - s * side, HUB[1] + s * r + c * side, HUB[2] + z];
  const pole = tube({
    path: (v) => place(v * 0.98, 0, 0.03), radius: () => 0.026, count: 2600,
    paint: () => WOOD,
  });
  const cloth = sheet({
    at: (u, v) => place(mix(0.2, 0.96, u), v * 0.25, 0.02 - 0.05 * v),
    count: 7000,
    paint: (u, v) => {
      const stick = (u * 8) % 1 < 0.16 || v > 0.92;
      return stick ? BARK : CLOTH;
    },
  });
  return [...pole, ...cloth];
}

function sails() {
  const knob = ball({
    at: [HUB[0], HUB[1], HUB[2] + 0.05], size: [0.09, 0.09, 0.06], count: 1200,
    paint: () => BARK,
  });
  return [...[0, 1, 2, 3].flatMap(sail), ...knob];
}

// The wind rises and falls: four whole turns, so the loop has no seam.
const spin = (t) => ({
  at: HUB, turn: [0, 0, -TAU * 4 * smooth(8.8, 19.6, t)],
});
const wind = (t) => smooth(8.8, 11, t) - smooth(17.6, 19.4, t);

function gusts(t) {
  const force = wind(t);
  if (force < 0.05) return [];
  const rng = random(27);
  return Array.from({ length: 22 }).flatMap((_, n) => {
    const [y, z, start] = [rng() * 2 - 0.8, rng() * 1.6 - 1, rng()];
    const head = ((start + (t / 20) * (7 + (n % 4))) % 1) * 4.4 - 2;
    return Array.from({ length: 70 }, (_x, i) => {
      const x = head - i * 0.009;
      const p = [x, y + 0.05 * Math.sin(x * 4 + n), z];
      return { p, color: WIND, glow: force * (1 - i / 80) * 0.9 };
    });
  }).filter((q) => q.glow > 0.1);
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'windmill.js', seconds: 20, seed: 27, burst: 1.3,
  parts: [
    { make: hill, at: 2.4 },
    { make: tower, at: 3.6, seconds: 2 },
    { make: roof, at: 5.6 },
    { make: sails, at: 7, seconds: 1.8, spin, then: 'sail' },
  ],
  after: [
    { at: 9.2, fn: 'spin' }, { at: 12.4, fn: 'gusts' }, { at: 16.4, fn: 'wind' },
  ],
  live: gusts,
  texts: (t) => [
    { text: TURN, y: 66, size: 40, alpha: fade(t, 2.6, 11.6) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 12, 19.6) },
    { text: WISH, y: 1190, size: 40, alpha: t < 1.3 ? 1 : fade(t, 12.4, 30) },
  ],
  camera: (t) => ({
    yaw: -0.24 + 0.16 * Math.sin((t / 20) * TAU), tilt: 0.12, y: -0.07, zoom: 0.75,
  }),
};
