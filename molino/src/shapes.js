// Code-art shapes: every shape is a list of points on a surface, each with its
// normal and colour. Pure and seeded: the same call always returns the same points.
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const blend = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** A seeded random source (mulberry32). */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The i-th pair of an even, never repeating spread over the unit square (the R2 sequence). */
export const spread = (i) => [(0.5 + i * 0.7548776662466927) % 1, (0.5 + i * 0.5698402909980532) % 1];

/** Rotates [x, y, z] by turn = [around x, around y, around z] radians. */
export function rotate([x, y, z], [rx = 0, ry = 0, rz = 0] = []) {
  let c = Math.cos(rx); let s = Math.sin(rx);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ry); s = Math.sin(ry);
  [x, z] = [x * c + z * s, z * c - x * s];
  c = Math.cos(rz); s = Math.sin(rz);
  return [x * c - y * s, x * s + y * c, z];
}

const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const point = (p, n, color, extra) => ({ p, n, color, ...extra });

/** An ellipsoid. paint(x, y, z) gets the point on the unit ball, before size and turn; warp may reshape it. */
export function ball({ at = [0, 0, 0], size, turn, count = 6000, paint, warp }) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const u = [Math.cos(i * GOLDEN) * r, y, Math.sin(i * GOLDEN) * r];
    const w = warp ? warp(...u) : u;
    const p = rotate(w.map((v, k) => v * size[k]), turn);
    const n = unit(rotate(u.map((v, k) => v / size[k]), turn));
    out.push(point(p.map((v, k) => v + at[k]), n, paint(...u)));
  }
  return out;
}

/** A surface p = at(u, v) with u and v in 0..1, seen from both sides. paint(u, v) gives its colour. */
export function sheet({ at, count = 4000, paint, start = 0, glow }) {
  const out = [];
  const e = 1e-3;
  for (let i = 0; i < count; i += 1) {
    const [u, v] = spread(i + start);
    const p = at(u, v);
    const du = at(u + e, v).map((x, k) => x - p[k]);
    const dv = at(u, v + e).map((x, k) => x - p[k]);
    out.push(point(p, unit(cross(du, dv)), paint(u, v), { both: true, glow }));
  }
  return out;
}

/** A tube along path(v), v in 0..1, as thick as radius(v). */
export function tube({ path, radius, count = 3000, paint, glow }) {
  const e = 1e-3;
  return sheet({
    count, glow, paint: (u, v) => paint(v, u),
    at: (u, v) => {
      const p = path(v);
      const dir = unit(path(v + e).map((x, k) => x - p[k]));
      const side = unit(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
      const up = cross(side, dir);
      const r = radius(v);
      return p.map((x, k) => x + (Math.cos(u * TAU) * side[k] + Math.sin(u * TAU) * up[k]) * r);
    },
  });
}

const inside = (poly, x, y) => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [ax, ay] = poly[i]; const [bx, by] = poly[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
};

/** A flat outline [[x, y], ...] cut out of a board `depth` thick. */
export function plate({ outline, depth = 0.08, at = [0, 0, 0], turn, count = 5000, paint }) {
  const xs = outline.map((q) => q[0]); const ys = outline.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const out = [];
  const put = (p, n, x, y) => out.push(point(rotate(p, turn).map((v, k) => v + at[k]), rotate(n, turn), paint(x, y)));
  for (let i = 0; out.length < count * 0.8 && i < count * 20; i += 1) {
    const [u, v] = spread(i);
    const x = mix(x0, x1, u); const y = mix(y0, y1, v);
    if (inside(outline, x, y)) { const s = i % 2 ? 1 : -1; put([x, y, (s * depth) / 2], [0, 0, s], x, y); }
  }
  for (let i = 0; i < count * 0.2; i += 1) {
    const [u, v] = spread(i);
    const k = u * outline.length; const a = outline[Math.floor(k)]; const b = outline[(Math.floor(k) + 1) % outline.length];
    const x = mix(a[0], b[0], k % 1); const y = mix(a[1], b[1], k % 1);
    put([x, y, (v - 0.5) * depth], unit([b[1] - a[1], a[0] - b[0], 0]), x, y);
  }
  return out;
}
