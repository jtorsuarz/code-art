import { blend, mix, random, smooth, tube } from '../shapes.js';

// Change these lines and the snowflake is yours.
const CALL = 'flake(level - 1)';
const STOP = 'if (level === 0) return';
const WISH = 'A snowflake made of snowflakes';
const DEEP = 2; // how many times a branch copies itself

const ICE = [120, 190, 255];
const WHITE = [255, 255, 255];
const VIOLET = [168, 140, 255];
const TAU = Math.PI * 2;
const SIXTH = TAU / 6;

// One branch, and on it six smaller ones that are the same branch again.
function grow(from, angle, size, level) {
  const along = (k) => [
    from[0] + Math.sin(angle) * size * k,
    from[1] + Math.cos(angle) * size * k,
  ];
  const mine = { from, to: along(1), level };
  if (level === 0) return [mine];
  const twigs = [0.32, 0.56, 0.8].flatMap((k) => [-1, 1].flatMap((side) =>
    grow(along(k), angle + side * SIXTH, size * (0.52 - k * 0.36), level - 1)));
  return [mine, ...twigs];
}

// Six arms: the same call, turned a sixth of a circle each time.
const flake = () => Array.from({ length: 6 })
  .flatMap((_, i) => grow([0, 0], i * SIXTH, 1.12, DEEP));

const COLORS = [VIOLET, ICE, WHITE];
const draw = (level, thick, count) => flake()
  .filter((b) => b.level === level)
  .flatMap(({ from, to }) => tube({
    path: (v) => [mix(from[0], to[0], v), mix(from[1], to[1], v), 0],
    radius: (v) => thick * (1.1 - v * 0.5), count,
    paint: (v, u) => blend(COLORS[level], WHITE, Math.abs(u - 0.5) * 0.7),
  }));

function arms() {
  return draw(2, 0.05, 6000);
}

function branches() {
  return draw(1, 0.032, 1100);
}

function needles() {
  return draw(0, 0.017, 170);
}

// Light runs from the centre to the tips, over and over.
function shine(t) {
  const out = [];
  if (t > 1.3 && t < 9.4) return snow(t);
  for (const { from, to, level } of flake()) {
    if (level === 0) continue;
    for (let k = 0; k < 14; k += 1) {
      const [x, y] = [mix(from[0], to[0], k / 13), mix(from[1], to[1], k / 13)];
      const wave = Math.sin(Math.hypot(x, y) * 7 - (t / 20) * TAU * 12);
      if (wave > 0.86) out.push({ p: [x, y, 0.07], color: WHITE, glow: 1 });
    }
  }
  return [...snow(t), ...out];
}

// Far away, the small ones keep falling.
function snow(t) {
  const rng = random(5);
  return Array.from({ length: 130 }, (_, i) => {
    const [x, start, z] = [rng() * 3.4 - 1.7, rng(), -0.5 - rng()];
    const age = (start + (t / 20) * (2 + (i % 3))) % 1;
    const p = [x + Math.sin(age * 8 + i) * 0.08, 1.7 - age * 3.4, z];
    return { p, color: ICE, glow: 0.3 + 0.4 * rng() };
  });
}

// Each level lands from the centre to the outside.
const outward = ([x, y]) => Math.min(1, Math.hypot(x, y) / 1.2);

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'snowflake.js', seconds: 20, seed: 8, burst: 1.3,
  parts: [
    { make: arms, at: 2.4, seconds: 1.8, order: outward, then: 'grow' },
    { make: branches, at: 4.8, seconds: 2, order: outward },
    { make: needles, at: 7.2, seconds: 2.2, order: outward },
  ],
  after: [{ at: 9.6, fn: 'grow' }, { at: 14, fn: 'shine' }],
  live: shine,
  texts: (t) => [
    { text: CALL, y: 66, size: 40, alpha: fade(t, 2.6, 11) },
    { text: STOP, y: 66, size: 40, alpha: fade(t, 11.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 10, 30) },
  ],
  // It spins like a wheel seen from the side: one full turn after it is built.
  camera: (t) => ({
    yaw: 0.3 * Math.sin((t / 20) * TAU) + smooth(10.5, 18.5, t) * TAU,
    tilt: 0.06, y: -0.02, zoom: 0.9,
  }),
};
