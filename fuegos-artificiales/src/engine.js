// Code-art engine: turns a piece into a grid of lit letters at any time t.
// No DOM here, so tests and the website share it. A frame is a pure function of (piece, t).
import { clamp, random, rotate, smooth } from './shapes.js';

/** The letters, from the faintest to the densest. */
export const RAMP = '.:;~=+*icvxtfLCJ0OQ8&%#@';
const LIGHT = [-0.42, 0.62, 0.66];

/** Builds a piece's parts once. A part is { make, at, seconds, label }: make() returns points, at is when it arrives. */
export function assemble(piece) {
  const rng = random(piece.seed ?? 7);
  const parts = piece.parts.map((part) => {
    const points = part.make();
    let low = Infinity; let high = -Infinity;
    for (const { p } of points) { low = Math.min(low, p[1]); high = Math.max(high, p[1]); }
    for (const q of points) {
      const a = rng() * Math.PI * 2; const r = 0.5 + rng() * 1.3;
      q.fly = [Math.cos(a) * r, (rng() - 0.35) * 1.8, Math.sin(a) * r];
      const h = (q.p[1] - low) / (high - low || 1);
      q.wait = (part.order ? part.order(q.p) : h) * 0.65 + rng() * 0.1;
      q.rank = rng();
    }
    return { seconds: 1.4, ...part, points };
  });
  return { piece, parts, total: parts.reduce((n, p) => n + p.points.length, 0) };
}

/** How much of its way home a point has travelled at t, 0 (scattered, unseen) to 1. The film opens on the finished figure. */
export function homing(piece, part, q, t) {
  const { burst } = piece;
  if (burst && t < burst + 1) {
    const k = (t - burst - q.rank * 0.25) / 0.75;
    return k <= 0 ? 1 : 1 - smooth(0, 1, k);
  }
  return smooth(0, 1, (t - part.at) / part.seconds / 0.3 - q.wait / 0.3);
}

/** The part being drawn at t (the last one that started), or null. */
export const running = (scene, t) => {
  const opened = scene.piece.burst && t < scene.piece.burst ? scene.parts.at(-1) : null;
  return opened ?? scene.parts.filter((p) => p.at <= t).at(-1) ?? scene.parts[0];
};

/** Draws the letters of time t: { cols, rows, glyph (RAMP index + 1, 0 = empty), color (rgb bytes), landed }. */
export function frame(scene, t, { cols, rows, cellW, cellH }) {
  const { piece } = scene;
  const size = cols * rows;
  const depth = new Float32Array(size).fill(-Infinity);
  const glyph = new Uint8Array(size);
  const color = new Uint8ClampedArray(size * 3);
  const cam = { yaw: 0, tilt: 0.08, zoom: 1, y: 0, x: 0, ...piece.camera(t) };
  const cy = Math.cos(cam.yaw); const sy = Math.sin(cam.yaw);
  const cx = Math.cos(cam.tilt); const sx = Math.sin(cam.tilt);
  const W = cols * cellW; const H = rows * cellH;
  const scale = H * 0.36 * cam.zoom;
  let landed = 0;

  const put = (x, y, z, n, rgb, { both, glow, k = 1, still }) => {
    let nx = 0; let ny = 0; let nz = 1;
    if (!still) {
      [x, z] = [x * cy + z * sy, z * cy - x * sy];
      [y, z] = [y * cx - z * sx, y * sx + z * cx];
    }
    if (n) {
      const ax = n[0] * cy + n[2] * sy; const az = n[2] * cy - n[0] * sy;
      nx = ax; ny = n[1] * cx - az * sx; nz = n[1] * sx + az * cx;
      if (nz < 0) { if (both) { nx = -nx; ny = -ny; nz = -nz; } else if (k > 0.98) return; }
    }
    const far = 5 / (5 - z);
    if (far <= 0) return;
    const c = Math.floor((W / 2 + (x - cam.x) * scale * far) / cellW);
    const r = Math.floor((H / 2 - (y - cam.y) * scale * far) / cellH);
    if (c < 0 || r < 0 || c >= cols || r >= rows) return;
    const i = r * cols + c;
    if (z <= depth[i]) return;
    const lit = glow ?? 0.3 + 0.78 * Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) + 0.25 * (1 - nz) ** 3;
    const level = clamp(lit * (0.35 + 0.65 * k));
    depth[i] = z;
    const ink = level * (0.45 + 0.55 * Math.max(...rgb) / 255);
    glyph[i] = 1 + Math.min(RAMP.length - 1, Math.floor(ink * RAMP.length));
    for (let j = 0; j < 3; j += 1) color[i * 3 + j] = rgb[j] * (0.25 + 0.85 * lit) * (0.3 + 0.7 * k);
  };

  for (const part of scene.parts) {
    if (piece.burst && t >= piece.burst + 1 && t < part.at) continue;
    if (!piece.burst && t < part.at) continue;
    const move = part.move?.(t);
    const spin = part.spin?.(t); // { at, turn }: the part turns around `at`, light included
    for (const q of part.points) {
      const k = homing(piece, part, q, t);
      if (k <= 0.01) continue;
      if (k > 0.99) landed += 1;
      else if (q.rank > 0.16 + 0.84 * smooth(0.75, 1, k)) continue; // few letters fly, the rest appear as they land
      const away = 1 - k;
      let p = move ? move(q.p) : q.p; let { n } = q;
      if (spin) {
        p = rotate(p.map((v, j) => v - spin.at[j]), spin.turn).map((v, j) => v + spin.at[j]);
        n = rotate(n, spin.turn);
      }
      put(p[0] + q.fly[0] * away, p[1] + q.fly[1] * away, p[2] + q.fly[2] * away, n, q.color, { both: q.both, glow: q.glow, k });
    }
  }
  for (const q of piece.live?.(t) ?? []) put(...q.p, null, q.color, { glow: q.glow ?? 1, still: q.still });
  return { cols, rows, glyph, color, landed };
}

/** Where a point of the figure falls on a W x H picture at time t: [x, y]. */
export function project(piece, t, [x, y, z], W, H) {
  const cam = { yaw: 0, tilt: 0.08, zoom: 1, y: 0, x: 0, ...piece.camera(t) };
  const a = x * Math.cos(cam.yaw) + z * Math.sin(cam.yaw); const b = z * Math.cos(cam.yaw) - x * Math.sin(cam.yaw);
  const up = y * Math.cos(cam.tilt) - b * Math.sin(cam.tilt); const near = y * Math.sin(cam.tilt) + b * Math.cos(cam.tilt);
  const s = (H * 0.36 * cam.zoom * 5) / (5 - near);
  return [W / 2 + (a - cam.x) * s, H / 2 - (up - cam.y) * s];
}

/** Where each function of a source starts and ends (0-based lines): { name: [first, last] }. */
export function functionsOf(source) {
  const lines = source.split(/\r?\n/);
  const found = {};
  for (let i = 0; i < lines.length; i += 1) {
    const name = /^(?:export )?(?:const|function) (\w+)/.exec(lines[i])?.[1];
    if (!name) continue;
    let end = i;
    if (!/;\s*$/.test(lines[i])) while (end < lines.length - 1 && !/^[}\])]/.test(lines[end])) end += 1;
    found[name] = [i, end];
  }
  return found;
}
