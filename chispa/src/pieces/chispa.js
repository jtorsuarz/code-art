import { ball, blend, random, sheet, tube } from '../shapes.js';

// Change these lines and the axolotl is yours.
const OPENING = 'npm run chispa';
const CLOSING = 'echo "hola"';
const NAME = 'Hola, soy Chispa';

const ROSE = [255, 132, 178];
const PALE = [255, 214, 226];
const WINE = [225, 29, 72];
const DARK = [70, 34, 58];
const WHITE = [255, 255, 255];
const near = (x, y, a, b, r) => Math.hypot(x - a, y - b) < r;
const both = (make) => [-1, 1].flatMap(make);

// Chispa is an axolotl made of static. The belly is lighter.
function body() {
  return ball({
    at: [0, -0.5, 0], size: [0.33, 0.52, 0.29], count: 20000,
    paint: (x, y, z) => (z > 0.2 && near(x, y, 0, -0.1, 0.62) ? PALE : ROSE),
  });
}

// A wide, flat head. The face is painted on it.
function head() {
  return ball({
    at: [0, 0.26, 0.04], size: [0.68, 0.42, 0.44], count: 42000,
    warp: (x, y, z) => [x * (1 - y * 0.16), y - 0.1 * x * x, z],
    paint: face,
  });
}

function face(x, y, z) {
  const s = Math.abs(x);
  if (z < 0) return ROSE;
  if (near(s, y, 0.55, 0.22, 0.04)) return WHITE;
  if (near(s * 0.95, y, 0.55, 0.13, 0.13)) return DARK;
  const smile = -0.3 + s * s * 0.9;
  if (s < 0.36 && Math.abs(y - smile) < 0.03) return DARK;
  if (near(s, y * 1.4, 0.7, -0.22, 0.12)) return WINE;
  return ROSE;
}

// Three feathered gills per side: they are its antennas.
function gills() {
  return both((side) => [0, 1, 2].flatMap((i) => {
    const lift = 0.95 - i * 0.62;
    const stem = (v) => [
      side * (0.52 + v * 0.5 * Math.cos(lift)),
      0.36 - i * 0.13 + v * 0.62 * Math.sin(lift) + v * v * 0.16,
      -0.08 - v * 0.12,
    ];
    const paint = (v) => blend(ROSE, WINE, Math.min(1, v * 1.6));
    const hairs = Array.from({ length: 16 }, (_, k) => {
      const root = stem(0.2 + (k / 16) * 0.8);
      const tip = (k % 2 ? 1 : -1) * 0.13;
      const path = (v) => [root[0] + side * v * 0.06, root[1] + v * tip, root[2]];
      return tube({ path, radius: () => 0.013, count: 260, paint: () => WINE });
    });
    const radius = (v) => 0.055 * (1.1 - v);
    return [...tube({ path: stem, radius, count: 3500, paint }), ...hairs.flat()];
  }));
}

function paws() {
  const paw = (at, size, turn) =>
    ball({ at, size, turn, count: 5000, paint: () => ROSE });
  return both((side) => [
    ...paw([side * 0.35, -0.36, 0.14], [0.08, 0.2, 0.08], [-0.5, 0, side]),
    ...paw([side * 0.23, -0.98, 0.14], [0.13, 0.08, 0.2], [0, side * 0.4, 0]),
  ]);
}

// A fin that waves to one side.
function tail() {
  return sheet({
    count: 22000,
    at: (u, v) => {
      const wide = 0.68 * Math.sin(Math.PI * (0.12 + v * 0.88)) * (u - 0.5);
      const wave = Math.sin(v * 3.4);
      return [0.12 + v * 0.95, -0.82 + wave * 0.42 + wide, -0.26 - v * 0.2];
    },
    paint: (u) => blend(ROSE, WINE, Math.abs(u - 0.5) * 2),
  });
}

// Every twelfth of a second the bolts take a new path.
function sparks(t) {
  const full = t < 1.3 || t > 17.2;
  const power = full ? 12 : t > 10.4 && t < 12.6 ? 8 : 1;
  const rng = random(Math.floor(t * 12) + 1);
  const dots = [];
  for (let bolt = 0; bolt < power; bolt += 1) {
    const side = rng() < 0.5 ? -1 : 1;
    let p = [side * (0.7 + rng() * 0.2), rng() * 1.1 - 0.1, 0.3];
    for (let step = 0; step < 6; step += 1) {
      const [out, up] = [side * rng() * 0.12, rng() * 0.4 - 0.17];
      const q = [p[0] + out, p[1] + up, 0.3];
      for (let k = 0; k < 1; k += 0.05) {
        const at = p.map((v, i) => v + (q[i] - v) * k);
        dots.push({ p: at, color: PALE, still: true });
      }
      p = q;
    }
  }
  return dots;
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'chispa.js', seconds: 20, seed: 25, burst: 1.3,
  parts: [
    { make: body, at: 2.4 },
    { make: paws, at: 4.0 },
    { make: head, at: 5.4, then: 'face' },
    { make: gills, at: 7.6 },
    { make: tail, at: 9.2 },
  ],
  after: [{ at: 10.6, fn: 'sparks' }],
  live: sparks,
  texts: (t) => [
    { text: `$ ${OPENING}`, y: 66, size: 40, alpha: fade(t, 2.6, 9) },
    { text: `$ ${CLOSING}`, y: 66, size: 40, alpha: fade(t, 11, 19.6) },
    { text: NAME, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 11, 30) },
  ],
  camera: (t) => {
    const k = Math.min(1, Math.max(0, (t - 12.4) / 4.8));
    const turn = k * k * (3 - 2 * k) * Math.PI * 2;
    return { yaw: -0.25 + turn, y: -0.06, zoom: 0.95, tilt: 0.12 };
  },
};
