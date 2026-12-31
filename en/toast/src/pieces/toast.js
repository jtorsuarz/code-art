import { ball, blend, mix, random, rotate, sheet, tube } from '../shapes.js';

// Change these lines and the toast is yours.
const LOOP = 'while (hasBubbles) rise()';
const CLOSING = 'bubbles.push(another)';
const WISH = "Here's to your deploy";
const CLINK = 11.6;

const GLASS = [176, 220, 255];
const WHITE = [255, 252, 240];
const HONEY = [226, 138, 34];
const GOLD = [255, 206, 92];
const FOAM = [255, 244, 206];
const ROSE = [255, 96, 150];
const TAU = Math.PI * 2;
const LOW = -0.42; // where the cup starts
const HIGH = 0.98;
const LINE = 0.66; // how high the drink reaches

// Each glass leans towards the other one: [side, tilt].
const GLASSES = [[-1, -0.2], [1, 0.2]];
const stand = (p, [side, tilt]) => {
  const [x, y, z] = rotate(p, [0, 0, tilt]);
  return [x + side * 0.52, y, z];
};
const both = (make) => GLASSES.flatMap((g) => make(g).map((q) => ({
  ...q, p: stand(q.p, g), n: q.n && rotate(q.n, [0, 0, g[1]]),
})));

const wide = (y) => {
  const h = Math.max(0, (y - LOW) / (HIGH - LOW));
  return 0.03 + 0.31 * Math.sin(Math.min(1, h * 1.7) * (Math.PI / 2)) - h * 0.05;
};
const spin = (u, r, y) => [Math.sin(u * TAU) * r, y, Math.cos(u * TAU) * r];

function foot() {
  return both(() => [
    ...sheet({
      at: (u, v) => spin(u, v * 0.36, -1.12 + 0.07 * (1 - v) ** 3),
      count: 9000, paint: (u, v) => blend(GLASS, WHITE, v ** 4),
    }),
    ...tube({
      path: (v) => [0, mix(-1.08, LOW + 0.03, v), 0], radius: () => 0.03,
      count: 5000, paint: (v, u) => blend(GLASS, WHITE, u),
    }),
  ]);
}

// Clear glass: a bright rim and a few reflections.
function cup() {
  return both(() => [
    ...sheet({
      at: (u, v) => {
        const y = mix(LOW, HIGH, v);
        return spin(Math.round(u * 14) / 14, wide(y) + 0.02, y);
      },
      count: 5000, glow: 0.5, paint: () => GLASS,
    }),
    ...sheet({
      at: (u, v) => spin(u, wide(HIGH) + 0.02, HIGH + v * 0.03),
      count: 2600, glow: 1, paint: () => WHITE,
    }),
  ]);
}

function drink() {
  return both(() => [
    ...sheet({
      at: (u, v) => {
        const y = mix(LOW + 0.02, LINE, v);
        return spin(u, wide(y), y);
      },
      count: 26000, paint: (u, v) => blend(HONEY, GOLD, v ** 0.8),
    }),
    ...sheet({
      at: (u, v) => spin(u, Math.sqrt(v) * wide(LINE), LINE),
      count: 6000, paint: () => FOAM,
    }),
  ]);
}

// A collar of foam: many small balls around the surface.
function foam() {
  const rng = random(9);
  return both(() => Array.from({ length: 46 }).flatMap((_, i) => {
    const size = 0.022 + rng() * 0.026;
    const at = spin(i / 46, wide(LINE) - 0.02, LINE + rng() * 0.05);
    const paint = (x, y) => blend(GOLD, FOAM, 0.6 + y * 0.4);
    return ball({ at, size: [size, size, size], count: 160, paint });
  }));
}

// Every bubble is one object of a list: it climbs, grows and pops.
function bubbles(t) {
  const rng = random(3);
  const out = [];
  if (t > 1.3 && t < 8.6) return out;
  for (let i = 0; i < 170; i += 1) {
    const [u, start, speed] = [rng(), rng(), 1 + Math.floor(rng() * 3)];
    const age = (start + (t / 10) * speed) % 1;
    const y = mix(LOW + 0.1, LINE, age);
    const a = u + Math.sin(age * 20 + i) * 0.01;
    const size = 0.006 + age * 0.014;
    for (let k = 0; k < 6; k += 1) {
      const [x, h, z] = spin(a, wide(y) + 0.015, y);
      const [dx, dy] = [Math.cos(k * 1.047), Math.sin(k * 1.047)];
      const p = [x + dx * size, h + dy * size, z];
      out.push({ p: stand(p, GLASSES[i % 2]), color: FOAM, glow: 1 });
    }
  }
  return [...out, ...clink(t, rng)];
}

// The glasses touch: sparks fly from the point where they meet.
function clink(t, rng) {
  const out = [];
  for (let i = 0; i < 320; i += 1) {
    const [a, speed, wait] = [rng() * TAU, 0.3 + rng(), rng() * 5];
    const age = t - CLINK - (i < 130 ? 0 : wait);
    if (age <= 0 || age > 1.8) continue;
    const r = speed * (1 - Math.exp(-age * 2.4));
    const y = 1.02 + Math.sin(a) * r * 0.6 - age * age * 0.18;
    const p = [Math.cos(a) * r, y, 0.2];
    out.push({ p, color: [GOLD, ROSE, WHITE][i % 3], glow: 1 - age / 1.8 });
  }
  return out;
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'toast.js', seconds: 20, seed: 3, burst: 1.3,
  parts: [
    { make: foot, at: 2.4 },
    { make: cup, at: 3.8 },
    { make: drink, at: 5.2, seconds: 2.4 },
    { make: foam, at: 7.6, seconds: 1 },
  ],
  after: [{ at: 8.6, fn: 'bubbles' }, { at: CLINK, fn: 'clink' }],
  live: bubbles,
  texts: (t) => [
    { text: LOOP, y: 66, size: 40, alpha: fade(t, 2.6, CLINK) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, CLINK + 0.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, CLINK, 30) },
  ],
  camera: (t) => ({
    yaw: 0.45 * Math.sin((t / 20) * TAU), tilt: 0.14, y: 0, zoom: 0.85,
  }),
};
