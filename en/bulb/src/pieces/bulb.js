import { ball, blend, mix, random, sheet, smooth, tube } from '../shapes.js';

// Change these lines and the bulb is yours.
const START = 'let light = false';
const TOGGLE = 'light = !light';
const WISH = 'A boolean that glows';
const CLICKS = [10, 11.8, 13, 14.6, 15.8]; // the seconds of every click

const GLASS = [150, 190, 236];
const AMBER = [255, 190, 70];
const HOT = [255, 246, 200];
const METAL = [190, 202, 226];
const SHADE = [92, 104, 146];
const WOOD = [168, 98, 62];
const BARK = [98, 54, 48];
const CREAM = [255, 240, 214];
const RED = [236, 66, 80];
const TAU = Math.PI * 2;
const NECK = -0.36;
const TOP = 1.02;
const FLOOR = -1.06;

// One click changes it, the next one changes it back.
const lit = (t) => t < 1.3 || CLICKS.filter((at) => at <= t).length % 2 === 1;

// The outline of the glass: a ball on top, a neck below.
const outline = (y) => {
  const [centre, r] = [0.44, 0.58];
  if (y > 0.12) return Math.sqrt(Math.max(0, r * r - (y - centre) ** 2));
  return mix(0.22, 0.484, smooth(NECK, 0.2, y));
};

function stand() {
  const [w, h, d] = [0.66, 0.26, 0.44];
  const grain = (u, v) => blend(BARK, WOOD, 0.7 + 0.3 * Math.sin(v * 30 + u * 5));
  const wall = (at, count) => sheet({ at, count, paint: grain });
  const y = (v) => FLOOR + v * h;
  return [
    ...wall((u, v) => [mix(-w, w, u), y(v), d], 9000),
    ...wall((u, v) => [mix(-w, w, u), y(v), -d], 3000),
    ...wall((u, v) => [w, y(v), mix(-d, d, u)], 4000),
    ...wall((u, v) => [-w, y(v), mix(-d, d, u)], 4000),
    ...wall((u, v) => [mix(-w, w, u), FLOOR + h, mix(-d, d, v)], 12000),
  ];
}

function button() {
  return ball({
    at: [0.4, FLOOR + 0.28, 0.2], size: [0.13, 0.09, 0.13], count: 3600,
    paint: (x, y) => (y < 0.1 ? CREAM : RED),
  });
}

function base() {
  const screw = tube({
    path: (v) => [0, mix(FLOOR + 0.26, NECK + 0.02, v), 0],
    radius: (v) => 0.225 + 0.022 * Math.sin(v * TAU * 5), count: 11000,
    paint: (v) => blend(SHADE, METAL, 0.5 + 0.5 * Math.sin(v * TAU * 5)),
  });
  const foot = tube({
    path: (v) => [0, FLOOR + 0.25 + v * 0.09, 0], radius: (v) => 0.33 - v * 0.04,
    count: 4000, paint: () => SHADE,
  });
  return [...screw, ...foot];
}

const coil = (v) => [
  mix(-0.2, 0.2, v), 0.42 + 0.07 * Math.cos(v * TAU * 6),
  0.07 * Math.sin(v * TAU * 6),
];

function filament() {
  const wire = (s) => tube({
    path: (v) => [s * mix(0.07, 0.2, v), mix(NECK, 0.46, v), 0],
    radius: () => 0.016, count: 1500, paint: () => METAL,
  });
  const curl = tube({
    path: coil, radius: () => 0.02, count: 4000, paint: () => AMBER,
  });
  return [...wire(1), ...wire(-1), ...curl];
}

// Few letters, so you can see through it.
function glass() {
  const dome = tube({
    path: (v) => [0, mix(NECK, TOP - 0.001, v), 0],
    radius: (v) => outline(mix(NECK, TOP, v)), count: 2300, paint: () => GLASS,
  });
  const rim = sheet({
    at: (u, v) => {
      const y = mix(NECK, TOP - 0.01, u);
      const a = (v - 0.5) * 0.12 + 2.3;
      return [Math.cos(a) * outline(y), y, Math.sin(a) * outline(y)];
    },
    count: 900, paint: () => CREAM,
  });
  return [...dome, ...rim];
}

const press = (t) => {
  const down = Math.max(0, ...CLICKS.map((at) =>
    (Math.abs(t - at) < 0.18 ? 1 - Math.abs(t - at) / 0.18 : 0)));
  return ([x, y, z]) => [x, y - down * 0.05, z];
};

// True: the coil burns, the glass fills with light and rays come out.
function light(t) {
  if (!lit(t)) return [];
  const rng = random(25);
  const flick = 0.92 + 0.08 * Math.sin((t / 20) * TAU * 40);
  const burn = Array.from({ length: 1500 }, (_, i) => {
    const [x, y, z] = coil(i / 1500);
    const p = [x, y + (rng() - 0.5) * 0.05, z + 0.03];
    return { p, color: HOT, glow: 1 };
  });
  const fill = Array.from({ length: 3400 }, () => {
    const [y, a, r] = [mix(NECK + 0.1, TOP - 0.03, rng()), rng() * TAU, rng()];
    const wide = outline(y) * 0.93 * Math.sqrt(r);
    const p = [Math.cos(a) * wide, y, Math.sin(a) * wide - 0.12];
    const near = 1 - Math.hypot(p[0], y - 0.42) / 0.8;
    const glow = flick * (0.35 + near * 0.6);
    return { p, color: blend(AMBER, HOT, near), glow };
  });
  return [...burn, ...fill, ...rays(t)];
}

function rays(t) {
  return Array.from({ length: 14 }).flatMap((_, n) => {
    const a = (n / 14) * TAU + 0.11;
    if (Math.abs(Math.sin(a) - 0.05) > 0.8) return [];
    const long = 0.2 + 0.08 * Math.sin((t / 20) * TAU * 10 + n * 2);
    return Array.from({ length: 90 }, (_x, i) => {
      const r = 0.72 + (i / 90) * long;
      const p = [Math.cos(a) * r, 0.44 + Math.sin(a) * r, 0];
      return { p, color: AMBER, glow: 1 - (i / 90) * 0.5 };
    });
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'bulb.js', seconds: 20, seed: 25, burst: 1.3,
  parts: [
    { make: stand, at: 2.4 },
    { make: button, at: 3.8, seconds: 1, move: press },
    { make: base, at: 4.8 },
    { make: filament, at: 6.2, then: 'coil' },
    { make: glass, at: 7.6, seconds: 1.8, then: 'outline' },
  ],
  after: [
    { at: 9.8, fn: 'lit' }, { at: 12, fn: 'light' }, { at: 16.4, fn: 'rays' },
  ],
  live: light,
  texts: (t) => [
    { text: START, y: 66, size: 40, alpha: fade(t, 2.6, 9.6) },
    { text: TOGGLE, y: 66, size: 40, alpha: fade(t, 10, 19.6) },
    { text: WISH, y: 1190, size: 44, alpha: t < 1.3 ? 1 : fade(t, 10.4, 30) },
  ],
  camera: (t) => ({
    yaw: 0.35 * Math.sin((t / 20) * TAU), tilt: 0.16, y: 0, zoom: 0.94,
  }),
};
