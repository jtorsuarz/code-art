// Original music for the pieces, made by code: no samples, no recordings.
// Every sound is written on a ring as long as the film, so what rings past the end is heard at the start and the loop has no seam.
import { random } from './shapes.js';

export const RATE = 48000;
const TAU = Math.PI * 2;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// 96 beats per minute: 8 bars of 4 beats are exactly 20 s. Notes are MIDI numbers; times are seconds.
export const SCORES = {
  tree: {
    seconds: 20, beat: 0.625, seed: 6, burst: 1.3,
    // One chord per bar: bass, then the notes of the arpeggio.
    bars: [
      [38, 62, 66, 69, 76], [35, 62, 66, 71, 74], [43, 62, 67, 71, 74], [40, 64, 67, 71, 79],
      [45, 61, 64, 69, 76], [43, 62, 67, 71, 78], [42, 62, 66, 69, 78], [45, 61, 67, 69, 76],
    ],
    // The tune enters with the crown: [beat, note, length in beats].
    tune: [
      [18.5, 81, 0.5], [19, 85, 1], [20, 86, 1.5], [21.5, 83, 0.5], [22, 79, 1], [23, 83, 1],
      [24, 81, 1.5], [25.5, 90, 0.5], [26, 86, 2], [28, 88, 1], [29, 85, 0.5], [29.5, 81, 1.5], [31, 79, 0.5], [31.5, 78, 0.5],
    ],
    drums: 12, // the beat they start on
    chimes: [7.4, 9.4, 11.6, 13.2], // the seconds when a part of the tree begins to land
  },
};

export function compose(score) {
  const { seconds, beat, seed, burst, bars, tune, drums, chimes } = score;
  const size = seconds * RATE;
  const dry = [new Float64Array(size), new Float64Array(size)];
  const wet = new Float64Array(size);
  const rng = random(seed);

  // Adds one sound: fn(t) is its wave, pan goes from 0 (left) to 1 (right), send is its share of echo.
  const add = (at, length, gain, pan, send, fn) => {
    const start = Math.round(at * RATE);
    const [l, r] = [Math.cos(pan * Math.PI / 2) * gain, Math.sin(pan * Math.PI / 2) * gain];
    for (let i = 0, n = Math.round(length * RATE); i < n; i += 1) {
      const v = fn(i / RATE) * Math.min(1, (n - i) / 480);
      const k = (((start + i) % size) + size) % size;
      dry[0][k] += v * l; dry[1][k] += v * r; wet[k] += v * gain * send;
    }
  };
  const bell = (at, note, gain, pan, long = 1.6) => {
    const f = hz(note) * TAU;
    add(at, long * 2.2, gain, pan, 0.5, (t) => Math.min(1, t * 700) * (
      Math.sin(f * t) * Math.exp(-t * 3 / long) + 0.35 * Math.sin(f * 2.003 * t) * Math.exp(-t * 5 / long)
      + 0.16 * Math.sin(f * 4.01 * t) * Math.exp(-t * 11)));
  };

  bars.forEach(([bass, ...chord], bar) => {
    const at = bar * 4 * beat; const long = 4 * beat;
    const swell = (t) => Math.min(1, t / 0.5) * Math.min(1, (long + 0.6 - t) / 0.6);
    chord.forEach((note, i) => {
      const f = hz(note - 12) * TAU;
      add(at, long + 0.6, 0.022, i / 3, 0.35, (t) => swell(t) * [1, 2, 3, 4].reduce((s, h) => s
        + (Math.sin(f * h * 1.002 * t) + Math.sin(f * h * 0.998 * t + i)) / h ** 1.7, 0));
    });
    for (const [b, g] of [[0, 1], [2.5, 0.7]]) {
      const f = hz(bass) * TAU;
      add(at + b * beat, 1.1, 0.2 * g, 0.5, 0.05, (t) => Math.min(1, t * 200) * Math.exp(-t * 2.4)
        * (Math.sin(f * t) + 0.4 * Math.sin(2 * f * t) + 0.15 * Math.sin(3 * f * t)));
    }
    // The arpeggio thickens as the tree grows.
    const steps = bar === 0 ? 4 : 8;
    for (let s = 0; s < steps; s += 1) {
      const note = chord[[0, 2, 1, 3, 2, 1, 3, 2][s]] + (bar > 2 && s % 4 === 3 ? 12 : 0);
      bell(at + (s * long) / steps, note, 0.13 + 0.03 * (s % 4 === 0), 0.25 + 0.5 * rng(), 1);
    }
  });
  for (const [b, note, long] of tune) bell(b * beat, note, 0.17, 0.5, 0.9 + long * 0.6);

  for (let b = drums; b < (seconds / beat) - 0.01; b += 0.5) {
    if (b % 2 === 0) add(b * beat, 0.35, 0.42, 0.5, 0, (t) => Math.exp(-t * 11) * Math.sin(TAU * (46 * t + 3.2 * (1 - Math.exp(-t * 32)))));
    let last = 0;
    add(b * beat, 0.09, b % 1 ? 0.05 : 0.028, 0.62, 0.2, (t) => {
      const n = rng() * 2 - 1; const high = n - last; last = n;
      return high * Math.min(1, t * 400) * Math.exp(-t * 55);
    });
  }

  // The burst: a breath of noise that falls while the letters fly.
  let low = 0;
  add(burst - 0.25, 1.7, 0.5, 0.5, 0.5, (t) => {
    low += ((rng() * 2 - 1) - low) * (0.03 + 0.25 * Math.exp(-((t - 0.25) ** 2) * 14));
    return low * Math.min(1, t / 0.25) * Math.exp(-Math.max(0, t - 0.25) * 2.6);
  });
  for (const at of chimes) {
    [86, 88, 90, 93, 98].forEach((note, i) => bell(at + i * 0.07, note, 0.045, 0.2 + i * 0.15, 0.8));
  }

  // Echo: four combs and two all-passes per side. The first lap only fills them, so the ring stays closed.
  [[1557, 1617, 1491, 1422], [1580, 1640, 1514, 1445]].forEach((delays, side) => {
    const combs = delays.map((d) => ({ buf: new Float64Array(d), i: 0, lp: 0 }));
    const passes = [225 + side * 23, 556 + side * 23].map((d) => ({ buf: new Float64Array(d), i: 0 }));
    for (let k = 0; k < size * 2; k += 1) {
      let v = 0;
      for (const c of combs) {
        const out = c.buf[c.i];
        c.lp = out * 0.7 + c.lp * 0.3;
        c.buf[c.i] = wet[k % size] + c.lp * 0.86;
        c.i = (c.i + 1) % c.buf.length;
        v += out / 4;
      }
      for (const p of passes) {
        const out = p.buf[p.i];
        p.buf[p.i] = v + out * 0.5;
        v = out - v * 0.5;
        p.i = (p.i + 1) % p.buf.length;
      }
      if (k >= size) dry[side][k - size] += v * 0.6;
    }
  });

  const peak = dry.reduce((m, side) => side.reduce((n, v) => Math.max(n, Math.abs(v)), m), 0);
  const [left, right] = dry.map((side) => side.map((v) => (v / peak) * 0.9));
  return { left, right };
}

// 16-bit stereo WAV.
export function wav({ left, right }) {
  const data = Buffer.alloc(44 + left.length * 4);
  data.write('RIFF', 0); data.writeUInt32LE(data.length - 8, 4); data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22);
  data.writeUInt32LE(RATE, 24); data.writeUInt32LE(RATE * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34);
  data.write('data', 36); data.writeUInt32LE(left.length * 4, 40);
  left.forEach((v, i) => { data.writeInt16LE(Math.round(v * 32767), 44 + i * 4); data.writeInt16LE(Math.round(right[i] * 32767), 46 + i * 4); });
  return data;
}
