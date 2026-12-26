import { blend, mix, random, sheet } from '../shapes.js';

// Change these lines and the party is yours.
const OPENING = 'git init 2027';
const CLOSING = 'git commit -m "año nuevo"';
const WISH = 'Primer commit de 2027';

const NIGHT = [40, 46, 92];
const STEEL = [96, 108, 172];
const GOLD = [255, 204, 92];
const ROSE = [255, 84, 140];
const MINT = [104, 240, 190];
const SKY = [120, 190, 255];
const WHITE = [255, 250, 236];
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

// Where each rocket opens, and when.
const PEONY = { at: [-0.52, 0.72, 0], start: 5 };
const RING = { at: [0.56, 0.86, -0.1], start: 6.8 };
const WILLOW = { at: [0.5, 0.05, 0.1], start: 8.6 };
const HEART = { at: [-0.5, -0.12, 0.1], start: 10.4 };
const ROCKETS = [PEONY, RING, WILLOW, HEART];

function city() {
  const rng = random(5);
  return Array.from({ length: 15 }).flatMap((_, i) => {
    const [wide, high] = [0.13 + rng() * 0.07, 0.22 + rng() * 0.36];
    const [x, z, seed] = [mix(-1.12, 0.98, i / 14), rng() * 0.3, rng()];
    return sheet({
      at: (u, v) => [x + u * wide, -1.12 + v * high, z], count: 3000,
      paint: (u, v) => {
        const [col, row] = [Math.floor(u * 5), Math.floor(v * high * 22)];
        const on = (Math.sin(col * 91 + row * 47 + seed * 99) + 1) / 2;
        if (col % 2 && row % 2 && on > 0.35) return GOLD;
        return blend(NIGHT, STEEL, 0.3 + seed * 0.5);
      },
    });
  });
}

const ray = (i, many) => {
  const y = 1 - (2 * (i + 0.5)) / many;
  const r = Math.sqrt(1 - y * y);
  return [Math.cos(i * GOLDEN) * r, y, Math.sin(i * GOLDEN) * r];
};

// A trail of light from the middle to the tip; gravity bends it.
function trail(at, d, { size, fall, from, to, steps = 26, low = 0.2 }) {
  return Array.from({ length: steps }, (_, k) => {
    const s = mix(low, 1, k / (steps - 1));
    const p = d.map((v, j) => at[j] + v * size * s);
    p[1] -= fall * s * s;
    return { p, color: blend(from, to, s), glow: 0.3 + 0.75 * s };
  });
}

function peony() {
  const look = { size: 0.48, fall: 0.06, from: ROSE, to: WHITE };
  return Array.from({ length: 130 }).flatMap((_, i) =>
    trail(PEONY.at, ray(i, 130), look));
}

function ring() {
  const look = { size: 0.42, fall: 0.03, from: SKY, to: MINT, low: 0.5 };
  return Array.from({ length: 40 }).flatMap((_, i) => {
    const a = (i / 40) * TAU;
    const d = [Math.cos(a), Math.sin(a) * 0.86, Math.sin(a) * 0.5];
    return trail(RING.at, d, look);
  });
}

function willow() {
  const look = { size: 0.46, fall: 0.6, from: WHITE, to: GOLD, steps: 40 };
  return Array.from({ length: 80 }).flatMap((_, i) => {
    const [x, y, z] = ray(i, 80);
    return trail(WILLOW.at, [x, Math.abs(y) * 0.9 + 0.2, z], look);
  });
}

function heart() {
  const look = { size: 0.026, fall: 0, from: GOLD, to: ROSE };
  return Array.from({ length: 90 }).flatMap((_, i) => {
    const a = (i / 90) * TAU;
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a);
    return trail(HEART.at, [16 * Math.sin(a) ** 3, y, 0], look);
  });
}

// A rocket opens from its middle: fast at first, then it floats.
const open = ({ at, start }) => (t) => {
  const k = t < 2.3 ? 1 : 1 - Math.exp(-Math.max(0, t - start) * 3.2);
  return (p) => p.map((v, j) => at[j] + (v - at[j]) * k);
};

// The rockets climb; at the end, one more every half second.
function sky(t) {
  const out = [];
  for (const { at, start } of ROCKETS) {
    const age = t - start + 0.9;
    if (age <= 0 || age > 1) continue;
    for (let k = 0; k < 26; k += 1) {
      const h = Math.max(0, age / 0.9 - k * 0.012);
      const p = [at[0], mix(-0.8, at[1], Math.min(1, h)), at[2]];
      out.push({ p, color: GOLD, glow: 1 - k / 26 });
    }
  }
  const rng = random(27);
  for (let i = 0; i < 12; i += 1) {
    const at = [rng() * 1.9 - 0.95, rng() * 1.1 - 0.1, -0.5];
    const color = [GOLD, ROSE, MINT, SKY][i % 4];
    const age = t - 12.4 - i * 0.5;
    if (age <= 0 || age > 1.4) continue;
    const look = { size: 0.55 * (1 - Math.exp(-age * 4)), fall: age * 0.12 };
    for (let k = 0; k < 90; k += 1) {
      const tips = { ...look, from: color, to: WHITE, steps: 9 };
      for (const q of trail(at, ray(k, 90), tips)) {
        out.push({ ...q, glow: q.glow * Math.min(1, (1.4 - age) * 2) });
      }
    }
  }
  return out.filter((q) => q.glow > 0.05);
}

const once = () => 0;
const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));
const rocket = (make, where) => ({
  make, at: where.start, seconds: 0.6, order: once, move: open(where),
});

export const piece = {
  file: 'fireworks.js', seconds: 20, seed: 1, burst: 1.3,
  parts: [
    { make: city, at: 2.4, seconds: 1.6 },
    rocket(peony, PEONY), rocket(ring, RING),
    rocket(willow, WILLOW), rocket(heart, HEART),
  ],
  after: [{ at: 12.4, fn: 'sky' }],
  live: sky,
  texts: (t) => [
    { text: `$ ${OPENING}`, y: 66, size: 40, alpha: fade(t, 2.6, 11.4) },
    { text: `$ ${CLOSING}`, y: 66, size: 40, alpha: fade(t, 12.4, 19.6) },
    { text: WISH, y: 1190, size: 46, alpha: t < 1.3 ? 1 : fade(t, 12.4, 30) },
  ],
  camera: (t) => ({
    yaw: 0.22 * Math.sin((t / 20) * TAU), tilt: 0.03, y: 0.08, zoom: 0.84,
  }),
};
