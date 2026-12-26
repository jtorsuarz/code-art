import {
  ball, blend, mix, random, rotate, sheet, smooth, tube,
} from '../shapes.js';

// Change these lines and the ball of yarn is yours.
const NOTE = '// TODO: ordenar esto';
const PULL = 'hilo.tirar() // ¿qué se rompe?';
const WISH = 'Mi código, visto por dentro';

const CORAL = [255, 104, 96];
const WINE = [176, 40, 88];
const GOLD = [255, 196, 92];
const WOOD = [214, 156, 98];
const TIP = [110, 220, 230];
const RUG = [70, 84, 168];
const NAVY = [38, 44, 104];
const TAU = Math.PI * 2;
const R = 0.72;
const FLOOR = -0.86;
const CENTRE = [0, FLOOR + R + 0.06, 0];

// Wool is a twist of two colours.
const wool = (a, b, twist) => (v, u) =>
  blend(a, b, 0.5 + 0.5 * Math.sin(v * twist + u * TAU));

// Dark on the sides, so every strand can be told from the next one.
const strand = (color) => (v, u) =>
  blend(WINE, color, Math.abs(Math.sin(u * TAU)) > 0.55 ? 1 : 0.15);

function core() {
  return ball({
    at: CENTRE, size: [R - 0.02, R - 0.02, R - 0.02], count: 9000,
    paint: () => WINE,
  });
}

// Every strand is a circle around the ball, thrown in any direction.
function strands() {
  const rng = random(26);
  return Array.from({ length: 30 }).flatMap((_, i) => {
    const turn = [rng() * TAU, rng() * TAU, rng() * TAU];
    const off = (rng() - 0.5) * 0.7;
    const r = Math.sqrt(R * R - off * off) + (i / 30) * 0.1;
    return tube({
      path: (v) => {
        const a = v * TAU;
        const p = [Math.cos(a) * r, off, Math.sin(a) * r];
        return rotate(p, turn).map((x, k) => x + CENTRE[k]);
      },
      radius: () => 0.05, count: 4200,
      paint: strand(i % 4 ? blend(CORAL, WINE, (i % 3) * 0.3) : GOLD),
    });
  });
}

function needles() {
  return [-1, 1].flatMap((s) => {
    const [from, to] = [[-s * 0.5, -0.5, -0.62], [s * 0.78, 0.98, -0.5]];
    return [
      ...tube({
        path: (v) => from.map((x, k) => mix(x, to[k], v)), radius: () => 0.036,
        count: 3600, paint: (v) => blend(WOOD, GOLD, 0.5 * Math.sin(v * 9)),
      }),
      ...ball({
        at: to, size: [0.085, 0.085, 0.085], count: 1200, paint: () => TIP,
      }),
    ];
  });
}

function rug() {
  return sheet({
    at: (u, v) => {
      const [r, a] = [Math.sqrt(v) * 1.12, u * TAU];
      return [Math.sin(a) * r, FLOOR - 0.02, Math.cos(a) * r];
    },
    count: 32000,
    paint: (u, v) => {
      const ring = (Math.sqrt(v) * 7) % 1 < 0.3;
      return ring ? blend(NAVY, TIP, 0.45) : blend(RUG, NAVY, v);
    },
  });
}

// Where the loose end lies: from under the ball to the front of the rug.
const loose = (v) => [
  0.62 * Math.sin(v * 7.5) * Math.min(1, v * 2.4), FLOOR + 0.035,
  0.3 + v * 0.68,
];

function end() {
  return tube({
    path: (v) => loose(v * 0.4), radius: () => 0.034, count: 4000,
    paint: wool(CORAL, WINE, 60),
  });
}

// Pull and the ball turns; wind it again and it turns back.
const pulled = (t) => smooth(10, 14, t) - smooth(15.4, 19, t);
const roll = (t) => ({ at: CENTRE, turn: [pulled(t) * TAU * 1.5, 0, 0] });

function thread(t) {
  const far = pulled(t);
  if (far < 0.01) return [];
  return Array.from({ length: 5200 }, (_, i) => {
    const [k, a] = [i / 5200, i * 2.4];
    const [x, y, z] = loose(0.4 + k * 0.6 * far);
    const p = [x + Math.cos(a) * 0.034, y + 0.03 * Math.abs(Math.sin(a)), z];
    const color = blend(CORAL, WINE, 0.5 + 0.5 * Math.sin(k * 90 * far + a));
    return { p, color, glow: 0.85 };
  });
}

const fade = (t, from, to) =>
  Math.max(0, Math.min(1, (t - from) * 2, (to - t) * 2));

export const piece = {
  file: 'yarn.js', seconds: 20, seed: 26, burst: 1.3,
  parts: [
    { make: rug, at: 2.4 },
    { make: core, at: 3.6, spin: roll },
    { make: strands, at: 4.8, seconds: 3, spin: roll },
    { make: needles, at: 7.8 },
    { make: end, at: 8.8, seconds: 1, then: 'loose' },
  ],
  after: [
    { at: 10.2, fn: 'pulled' }, { at: 12, fn: 'thread' }, { at: 16, fn: 'roll' },
  ],
  live: thread,
  texts: (t) => [
    { text: NOTE, y: 66, size: 40, alpha: fade(t, 2.6, 9.6) },
    { text: PULL, y: 66, size: 40, alpha: fade(t, 10, 19.6) },
    { text: WISH, y: 1190, size: 40, alpha: t < 1.3 ? 1 : fade(t, 10.4, 30) },
  ],
  camera: (t) => ({
    yaw: 0.3 * Math.sin((t / 20) * TAU), tilt: 0.36, y: -0.08, zoom: 0.94,
  }),
};
