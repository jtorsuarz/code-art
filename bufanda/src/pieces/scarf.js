import { ball, blend, mix, random, rotate, tube } from '../shapes.js';

// Change these lines and the scarf is yours.
const LOOP = 'for (f of filas) for (p of f) tejer(p)';
const CLOSING = 'return bufanda';
const WISH = 'Un bucle dentro de otro';

const WINE = [226, 58, 96];
const ROSE = [255, 128, 150];
const CREAM = [255, 238, 210];
const BLUE = [92, 128, 250];
const STEEL = [196, 214, 240];
const GOLD = [255, 206, 92];
const TAU = Math.PI * 2;
const STITCHES = 14; // how many in each row

// The drawing of the wool: a stripe, a zigzag and dots.
const wool = (row, stitch) => {
  const r = row % 16;
  if (r === 0 || r === 8) return CREAM;
  if (r === 4) return stitch % 2 ? CREAM : BLUE;
  if (r > 9 && r < 15) return (stitch + Math.abs(r - 12)) % 4 === 0 ? CREAM : BLUE;
  return blend(WINE, ROSE, (row % 2) * 0.35);
};

// One stitch is a V: two short threads that lean on each other.
const stitch = ([x, y, z], size, turn, color) => [-1, 1].flatMap((s) => {
  const [dx, , dz] = rotate([s * size * 0.42, 0, 0], [0, turn, 0]);
  return ball({
    at: [x + dx, y, z + dz], size: [size * 0.36, size * 0.8, size * 0.42],
    turn: [0, turn, s * -0.5], count: 56,
    paint: (a, b) => blend(color, CREAM, Math.max(0, b) * 0.3),
  });
});

// Two loops, one inside the other: that is all the knitting there is.
function knit(rows, place, first = 0) {
  const out = [];
  for (let row = 0; row < rows; row += 1) {
    for (let n = 0; n < STITCHES; n += 1) {
      const { p, size, turn } = place(row / rows, (n + 0.5) / STITCHES);
      out.push(...stitch(p, size, turn, wool(row + first, n)));
    }
  }
  return out;
}

// The part around the neck: a thick ring that leans forward.
function collar() {
  return [0, 1].flatMap((lap) => knit(74, (u, v) => {
    const [a, b] = [u * TAU, (v - 0.5) * 2.6];
    const r = 0.56 + lap * 0.03 + Math.cos(b) * 0.17;
    const y = 0.62 + lap * 0.24 + Math.sin(b) * 0.17 - Math.cos(a) * 0.12;
    const p = [Math.sin(a) * r, y, Math.cos(a) * r * 0.86];
    return { p, size: 0.034, turn: a };
  }, lap * 5));
}

const tail = (side, long, turn) => (u, v) => {
  const x = side * 0.2 + (v - 0.5) * 0.46 + side * u * 0.12;
  const wave = Math.sin(u * 7 + side) * 0.04;
  const p = [x, 0.5 - u * long, 0.66 + wave + side * 0.04];
  return { p, size: 0.034, turn };
};

function left() {
  return knit(30, tail(-1, 1.36, -0.12));
}

function right() {
  return knit(26, tail(1, 1.16, 0.12), 8);
}

function fringe() {
  return [[-1, 1.36], [1, 1.16]].flatMap(([side, long]) =>
    Array.from({ length: 12 }).flatMap((_, i) => {
      const { p } = tail(side, long, 0)(1, (i + 0.5) / 12);
      return tube({
        path: (v) => [p[0] + Math.sin(v * 4 + i) * 0.014, p[1] - v * 0.2, p[2]],
        radius: (v) => 0.015 + v * 0.004, count: 420,
        paint: () => (i % 3 ? WINE : CREAM),
      });
    }));
}

// The ball of wool that is left, with its two needles.
function yarn() {
  const at = [0.84, -0.84, 0.3];
  const lines = (x, y, z) => {
    const wrap = Math.sin(x * 26 + y * 14) + Math.sin(z * 22 - y * 18);
    return blend(WINE, ROSE, wrap > 0 ? 0.9 : 0.1);
  };
  const needle = (lean) => tube({
    path: (v) => [at[0] + mix(-0.3, 0.3, v) * lean, mix(-1.04, -0.3, v), 0.24],
    radius: () => 0.018, count: 1600, paint: () => STEEL,
  });
  const knob = (lean) => ball({
    at: [at[0] + 0.3 * lean, -0.28, 0.24], size: [0.045, 0.045, 0.045],
    count: 500, paint: () => GOLD,
  });
  const wound = ball({ at, size: [0.27, 0.27, 0.27], count: 9000, paint: lines });
  return [...wound, ...[-1, 1].flatMap((s) => [...needle(s), ...knob(s)])];
}

// Snow, because that is what a scarf is for.
function snow(t) {
  const rng = random(8);
  return Array.from({ length: 120 }, (_, i) => {
    const [x, start, z] = [rng() * 3 - 1.5, rng(), rng() * 1.8 - 0.9];
    const age = (start + (t / 20) * (2 + (i % 3))) % 1;
    const p = [x + Math.sin(age * 8 + i) * 0.07, 1.5 - age * 3, z];
    return { p, color: STEEL, glow: 0.7 };
  });
}

// A breath of wind: the lower the wool, the more it swings.
const swing = (t) => ([x, y, z]) => {
  const low = Math.max(0, 0.5 - y);
  const wind = Math.sin((t / 20) * TAU * 5 + y * 2);
  return [x + wind * low * 0.05, y, z + wind * low * 0.07];
};

const down = (from, long) => ([, y]) =>
  Math.max(0, Math.min(1, (from - y) / long));
const round = ([x, , z]) => (Math.atan2(x, z) / TAU + 1) % 1;

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'scarf.js', seconds: 20, seed: 11, burst: 1.3,
  parts: [
    { make: yarn, at: 2.4 },
    { make: collar, at: 3.6, seconds: 3.4, order: round, then: 'knit' },
    { make: left, at: 7, seconds: 2.4, order: down(0.5, 1.4), move: swing },
    { make: right, at: 9.4, seconds: 2.2, order: down(0.5, 1.2), move: swing },
    { make: fringe, at: 11.6, seconds: 1.2, move: swing },
  ],
  after: [{ at: 13, fn: 'knit' }, { at: 16.4, fn: 'swing' }],
  live: snow,
  texts: (t) => [
    { text: LOOP, y: 66, size: 40, alpha: fade(t, 2.6, 12.6) },
    { text: CLOSING, y: 66, size: 40, alpha: fade(t, 13, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 11.6, 30) },
  ],
  camera: (t) => ({
    yaw: 0.5 * Math.sin((t / 20) * TAU), tilt: 0.22, y: -0.08, zoom: 0.8,
  }),
};
