// Original music for the pieces, made by code: no samples, no recordings.
// Every sound is written on a ring as long as the film, so what rings past the end is heard at the start and the loop has no seam.
import { random } from './shapes.js';

export const RATE = 48000;
const TAU = Math.PI * 2;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Every score fills exactly 20 s with bars of 4 beats: 8 bars at 96 beats per minute, 6 at 72 or 12 at 144. Notes are MIDI numbers; times are seconds.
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
  // Slow and without drums: only ice and wind.
  frost: {
    seconds: 20, beat: 20 / 24, seed: 11, burst: 1.3,
    bars: [
      [45, 64, 67, 71, 76], [41, 60, 64, 69, 76], [48, 64, 67, 71, 79],
      [43, 62, 67, 69, 74], [41, 60, 65, 69, 76], [40, 59, 64, 67, 74],
    ],
    tune: [
      [10, 88, 1], [11, 86, 1], [12, 83, 2], [14, 84, 1], [15, 81, 1], [16, 88, 1.5], [17.5, 91, 0.5], [18, 88, 2],
      [20, 86, 1], [21, 83, 1], [22, 79, 1.5], [23.5, 83, 0.5],
    ],
    drums: Infinity,
    chimes: [5.6, 8.8, 10.8, 13.2],
  },
  // A slow song that opens with the petals.
  rose: {
    seconds: 20, beat: 20 / 24, seed: 21, burst: 1.3,
    bars: [
      [41, 60, 65, 69, 77], [38, 62, 65, 69, 77], [46, 62, 65, 70, 74],
      [48, 60, 64, 67, 76], [45, 60, 64, 69, 76], [46, 62, 65, 69, 74],
    ],
    tune: [
      [10.5, 74, 0.5], [11, 77, 1], [12, 79, 1.5], [13.5, 76, 0.5], [14, 72, 2], [16, 81, 1.5], [17.5, 79, 0.5],
      [18, 76, 1], [19, 72, 1], [20, 74, 1], [21, 77, 1], [22, 81, 1], [23, 79, 1],
    ],
    drums: Infinity,
    chimes: [6.2, 8.6, 11.6],
  },
  bouquet: {
    seconds: 20, beat: 0.625, seed: 14, burst: 1.3,
    bars: [
      [48, 60, 64, 67, 76], [43, 59, 62, 67, 74], [45, 60, 64, 69, 76], [41, 60, 65, 69, 77],
      [48, 64, 67, 72, 76], [40, 59, 64, 67, 76], [41, 60, 65, 69, 77], [43, 59, 62, 65, 74],
    ],
    tune: [
      [19, 79, 1], [20, 83, 1.5], [21.5, 79, 0.5], [22, 76, 2], [24, 81, 1], [25, 84, 1.5], [26.5, 81, 0.5], [27, 77, 1],
      [28, 79, 1], [29, 83, 1], [30, 86, 1.5], [31.5, 83, 0.5],
    ],
    drums: 16,
    chimes: [4.4, 7.6, 11.8],
  },
  // Twelve strokes of a clock, one per grape, from second 12.5.
  grapes: {
    seconds: 20, beat: 0.5, seed: 30, burst: 1.3,
    bars: [
      [48, 60, 64, 67, 76], [43, 59, 62, 67, 74], [45, 60, 64, 69, 76], [41, 60, 65, 69, 77], [48, 64, 67, 72, 76],
      [43, 59, 62, 67, 79], [48, 60, 64, 67, 79], [40, 59, 64, 67, 76], [41, 60, 65, 69, 79], [43, 59, 62, 67, 79],
    ],
    tune: [
      ...Array.from({ length: 12 }, (_, i) => [25 + i, 67, 2]), [25, 79, 1], [27, 76, 1], [29, 79, 1], [31, 83, 1], [33, 81, 1], [35, 84, 1],
      [36, 86, 1], [37, 91, 1], [38, 88, 0.5], [38.5, 86, 1],
    ],
    drums: 13,
    chimes: [3.9, 6.4, 18],
  },
  // Ten ticks from second 9; the drums and the tune enter at midnight, second 14.
  midnight: {
    seconds: 20, beat: 0.5, seed: 31, burst: 1.3,
    bars: [
      [45, 60, 64, 69, 76], [41, 60, 65, 69, 77], [48, 60, 64, 67, 76], [43, 59, 62, 67, 74], [45, 60, 64, 69, 76],
      [41, 60, 65, 69, 77], [43, 59, 62, 67, 74], [48, 64, 67, 72, 79], [41, 60, 65, 69, 81], [43, 59, 62, 67, 83],
    ],
    tune: [
      ...Array.from({ length: 10 }, (_, i) => [18 + i, i % 2 ? 67 : 72, 0.5]),
      [28, 84, 1], [29, 88, 1], [30, 91, 1.5], [31.5, 88, 0.5], [32, 89, 1], [33, 93, 1.5], [34.5, 89, 0.5], [35, 88, 1],
      [36, 86, 1], [37, 91, 1], [38, 95, 1], [39, 91, 1],
    ],
    drums: 28,
    chimes: [5.2, 7, 14, 14.5],
  },
  // One chime per rocket; the drums and the tune enter with the last twelve.
  fireworks: {
    seconds: 20, beat: 0.5, seed: 41, burst: 1.3,
    bars: [
      [50, 62, 66, 69, 78], [47, 62, 66, 71, 78], [43, 62, 67, 71, 79], [45, 61, 64, 69, 76], [50, 62, 66, 69, 81],
      [47, 62, 66, 71, 78], [43, 59, 62, 67, 79], [45, 61, 64, 69, 81], [43, 62, 67, 71, 83], [45, 61, 64, 69, 76],
    ],
    tune: [
      [25, 78, 0.5], [25.5, 81, 0.5], [26, 86, 1.5], [27.5, 83, 0.5], [28, 85, 1], [29, 88, 1], [30, 85, 0.5], [30.5, 81, 1.5],
      [32, 83, 1], [33, 86, 1], [34, 91, 1.5], [35.5, 90, 0.5], [36, 88, 1], [37, 85, 1], [38, 81, 1.5],
    ],
    drums: 25,
    chimes: [5, 6.8, 8.6, 10.4],
  },
  // Two notes that take turns, like a pendulum, while the sand falls.
  hourglass: {
    seconds: 20, beat: 20 / 24, seed: 42, burst: 1.3,
    bars: [
      [40, 59, 64, 67, 71], [45, 60, 64, 69, 72], [38, 57, 62, 66, 74],
      [43, 59, 62, 67, 74], [36, 60, 64, 67, 76], [47, 59, 63, 66, 71],
    ],
    tune: [
      [10, 76, 0.5], [10.5, 83, 0.5], [11, 79, 1], [12, 74, 0.5], [12.5, 83, 0.5], [13, 78, 1], [14, 79, 2],
      [16, 72, 0.5], [16.5, 84, 0.5], [17, 79, 1], [18, 76, 2], [20, 75, 0.5], [20.5, 83, 0.5], [21, 78, 1], [22, 71, 1.5],
    ],
    drums: Infinity,
    chimes: [4.2, 5.6, 7, 8.6],
  },
  // The two high chimes at second 11.6 are the glasses.
  toast: {
    seconds: 20, beat: 0.625, seed: 43, burst: 1.3,
    bars: [
      [41, 60, 65, 69, 76], [50, 62, 65, 69, 77], [46, 62, 65, 69, 74], [48, 60, 64, 67, 74],
      [41, 60, 65, 69, 79], [45, 60, 64, 67, 76], [46, 62, 65, 70, 77], [48, 60, 64, 70, 76],
    ],
    tune: [
      [19, 81, 0.5], [19.5, 84, 0.5], [20, 88, 1.5], [21.5, 84, 0.5], [22, 79, 1.5], [23.5, 81, 0.5], [24, 86, 1], [25, 89, 1],
      [26, 86, 0.5], [26.5, 82, 1], [28, 84, 1], [29, 82, 0.5], [29.5, 79, 1], [30.5, 76, 1],
    ],
    drums: 19,
    chimes: [3.8, 7.6, 11.6, 11.8],
  },
  // A walking song in a desert scale: E, F, G sharp, A, B, C, D.
  camel: {
    seconds: 20, beat: 0.625, seed: 44, burst: 1.3,
    bars: [
      [40, 59, 64, 68, 76], [41, 60, 65, 69, 77], [40, 59, 64, 68, 76], [38, 57, 62, 65, 74],
      [40, 59, 64, 68, 76], [41, 60, 65, 69, 77], [45, 60, 64, 69, 76], [40, 59, 64, 68, 76],
    ],
    tune: [
      [16, 76, 0.5], [16.5, 77, 0.5], [17, 80, 1], [18, 81, 0.5], [18.5, 80, 0.5], [19, 77, 1], [20, 81, 1], [21, 84, 0.5], [21.5, 83, 0.5],
      [22, 81, 0.5], [22.5, 80, 1], [24, 76, 1], [25, 81, 1], [26, 84, 0.5], [26.5, 83, 0.5], [27, 81, 1], [28, 80, 1], [29, 77, 1], [30, 76, 1.5],
    ],
    drums: 8,
    chimes: [6.2, 9.2, 11.6],
  },
  // The tune stops for a moment before the slice comes out.
  roscon: {
    seconds: 20, beat: 0.5, seed: 46, burst: 1.3,
    bars: [
      [43, 59, 62, 67, 74], [48, 60, 64, 67, 76], [50, 57, 62, 66, 74], [43, 59, 62, 67, 79], [40, 59, 64, 67, 76],
      [45, 60, 64, 69, 76], [48, 60, 64, 67, 79], [50, 57, 62, 66, 78], [43, 59, 62, 67, 79], [50, 57, 62, 66, 74],
    ],
    tune: [
      [18, 79, 0.5], [18.5, 78, 0.5], [19, 76, 1], [20, 74, 1], [21, 76, 0.5], [21.5, 78, 1],
      [24, 79, 0.5], [24.5, 83, 0.5], [25, 86, 1], [26, 88, 0.5], [26.5, 86, 0.5], [27, 83, 1], [28, 81, 1], [29, 86, 1], [30, 90, 0.5], [30.5, 86, 1],
      [32, 91, 1], [33, 86, 0.5], [33.5, 83, 0.5], [34, 79, 1.5], [36, 81, 1], [37, 78, 1], [38, 74, 1.5],
    ],
    drums: 24,
    chimes: [3.4, 7.2, 9, 11.8],
  },
  // It sinks while the snowman melts and climbs again with the snow.
  snowman: {
    seconds: 20, beat: 0.625, seed: 51, burst: 1.3,
    bars: [
      [48, 60, 64, 67, 76], [45, 60, 64, 69, 76], [41, 60, 65, 69, 77], [43, 59, 62, 67, 79],
      [40, 59, 64, 67, 76], [38, 57, 62, 65, 74], [43, 59, 62, 67, 74], [48, 60, 64, 67, 79],
    ],
    tune: [
      [15.5, 88, 1], [16.5, 86, 1], [17.5, 84, 1], [18.5, 83, 1], [19.5, 79, 1], [20.5, 77, 1], [21.5, 74, 1], [22.5, 72, 1.5],
      [24, 74, 0.5], [24.5, 76, 0.5], [25, 79, 1], [26, 83, 1], [27, 86, 1], [28, 88, 1], [29, 91, 1], [30, 88, 1.5],
    ],
    drums: 24,
    chimes: [3.6, 5.4, 7.8, 15],
  },
  // The same three notes again and again, each time smaller and higher.
  snowflake: {
    seconds: 20, beat: 20 / 24, seed: 52, burst: 1.3,
    bars: [
      [38, 62, 65, 69, 77], [46, 62, 65, 70, 77], [41, 60, 65, 69, 76],
      [48, 60, 64, 67, 79], [43, 62, 67, 70, 77], [45, 61, 64, 69, 76],
    ],
    tune: [
      [5.8, 74, 2], [8.6, 74, 1], [9.2, 77, 1], [11, 86, 0.5], [11.5, 89, 0.5], [12, 91, 1.5],
      [14, 84, 0.5], [14.5, 88, 0.5], [15, 91, 1.5], [17, 82, 0.5], [17.5, 86, 0.5], [18, 89, 1.5], [20, 81, 0.5], [20.5, 85, 0.5], [21, 88, 2],
    ],
    drums: Infinity,
    chimes: [2.4, 4.8, 7.2, 10.5],
  },
  // A slow morning; one bell per sip from second 9.
  coffee: {
    seconds: 20, beat: 0.625, seed: 53, burst: 1.3,
    bars: [
      [41, 57, 60, 64, 76], [40, 55, 59, 62, 74], [38, 57, 60, 65, 72], [43, 57, 59, 65, 74],
      [41, 57, 60, 64, 76], [40, 56, 59, 62, 76], [45, 55, 60, 64, 72], [43, 57, 59, 65, 74],
    ],
    tune: [
      [14.4, 84, 1], [16.8, 81, 1], [19.2, 79, 1], [21.6, 76, 1],
      [24.5, 76, 0.5], [25, 79, 0.5], [25.5, 81, 1], [26.5, 84, 1.5], [28, 83, 0.5], [28.5, 81, 0.5], [29, 79, 1], [30, 74, 1.5],
    ],
    drums: 12,
    chimes: [3.6, 6.4, 15.4],
  },
  // Nothing in a hurry: it is Sunday.
  fireplace: {
    seconds: 20, beat: 20 / 24, seed: 54, burst: 1.3,
    bars: [
      [43, 59, 62, 67, 74], [40, 59, 64, 67, 71], [48, 60, 64, 67, 76],
      [45, 60, 64, 69, 72], [47, 59, 62, 66, 74], [50, 57, 62, 66, 72],
    ],
    tune: [
      [9.6, 74, 1], [10.6, 79, 1.5], [12, 81, 0.5], [12.5, 79, 0.5], [13, 76, 2], [15, 72, 1], [16, 74, 1.5], [17.5, 78, 0.5],
      [18, 81, 2], [20, 79, 0.5], [20.5, 78, 0.5], [21, 74, 1.5], [22.5, 69, 1],
    ],
    drums: Infinity,
    chimes: [4.2, 5.4, 8],
  },
  // A loop of three notes inside every beat of the bar, like the stitches in a row.
  scarf: {
    seconds: 20, beat: 0.5, seed: 55, burst: 1.3,
    bars: [
      [45, 61, 64, 69, 76], [42, 61, 66, 69, 78], [38, 62, 66, 69, 78], [40, 59, 64, 68, 76], [45, 61, 64, 69, 81],
      [42, 61, 66, 69, 78], [38, 62, 66, 69, 78], [40, 59, 64, 68, 80], [38, 62, 66, 69, 81], [40, 59, 64, 68, 76],
    ],
    tune: [0, 1, 2, 3, 4, 5, 6].flatMap((k) => {
      const at = 11 + k * 4; const up = [0, -3, -7, -5, 0, 2, -5][k];
      return [[at, 81 + up, 0.5], [at + 0.5, 85 + up, 0.5], [at + 1, 88 + up, 1], [at + 2, 85 + up, 0.5]];
    }),
    drums: 14,
    chimes: [3.6, 7, 9.4, 13],
  },
  // Wide chords that open when the curtains arrive.
  aurora: {
    seconds: 20, beat: 20 / 24, seed: 56, burst: 1.3,
    bars: [
      [40, 59, 64, 66, 71], [48, 59, 64, 67, 71], [43, 59, 62, 66, 74],
      [38, 57, 62, 66, 76], [48, 59, 64, 67, 78], [47, 57, 62, 66, 74],
    ],
    tune: [
      [9.2, 83, 1.5], [11, 78, 1], [12, 86, 2], [14, 85, 1], [15, 81, 1], [16, 90, 2], [18, 88, 1], [19, 83, 1], [20, 86, 1.5], [21.5, 85, 0.5], [22, 78, 2],
    ],
    drums: Infinity,
    chimes: [6.2, 7.6, 10, 12.4],
  },
  // Light steps on the snow; the tune hides when the coat turns white.
  fox: {
    seconds: 20, beat: 0.625, seed: 57, burst: 1.3,
    bars: [
      [45, 60, 64, 69, 76], [38, 57, 62, 65, 74], [40, 59, 64, 67, 76], [45, 60, 64, 69, 72],
      [41, 60, 65, 69, 77], [38, 57, 62, 65, 77], [40, 59, 64, 68, 76], [45, 60, 64, 69, 76],
    ],
    tune: [
      [6, 76, 0.5], [6.5, 81, 0.5], [7.5, 80, 0.5], [8, 76, 0.5], [8.5, 77, 0.5], [9.5, 74, 1], [11, 72, 0.5], [11.5, 76, 0.5], [12.5, 81, 1.5],
      [22, 88, 0.5], [22.5, 93, 0.5], [23.5, 92, 0.5], [24, 88, 0.5], [24.5, 89, 0.5], [25.5, 86, 1], [27, 84, 0.5], [27.5, 88, 0.5], [28.5, 81, 1.5], [30.5, 80, 0.5],
    ],
    drums: 6,
    chimes: [6.8, 10, 11.4, 13.4],
  },
  // It climbs with the light, one step after another, and arrives with the flag at second 17.
  mountain: {
    seconds: 20, beat: 0.5, seed: 58, burst: 1.3,
    bars: [
      [38, 57, 62, 66, 74], [43, 59, 62, 67, 74], [47, 59, 62, 66, 78], [45, 57, 61, 64, 76], [43, 59, 62, 67, 79],
      [38, 57, 62, 66, 78], [40, 59, 64, 67, 79], [45, 61, 64, 69, 81], [43, 59, 62, 67, 83], [45, 61, 64, 69, 76],
    ],
    tune: [
      [20, 74, 1], [21, 76, 1], [22, 78, 1], [23, 79, 1], [24, 79, 1], [25, 81, 1], [26, 83, 1], [27, 86, 1],
      [28, 81, 1], [29, 85, 1], [30, 88, 1], [31, 85, 1], [32, 86, 1], [33, 88, 0.5], [33.5, 90, 0.5], [34, 93, 2], [36, 91, 0.5], [36.5, 88, 1], [38, 85, 1.5],
    ],
    drums: 20,
    chimes: [2.4, 4.6, 6.8, 17],
  },
  // Fast: the drums enter with the head, the tune with the sparks.
  chispa: {
    seconds: 20, beat: 20 / 48, seed: 33, burst: 1.3,
    bars: [
      [40, 59, 64, 67, 76], [36, 60, 64, 67, 76], [43, 59, 62, 67, 79], [38, 57, 62, 66, 78],
      [40, 59, 64, 67, 76], [36, 60, 64, 67, 76], [43, 59, 62, 67, 79], [38, 57, 62, 66, 78],
      [40, 59, 64, 67, 76], [36, 60, 64, 67, 76], [43, 59, 62, 67, 79], [47, 59, 63, 66, 78],
    ],
    tune: [
      [25.5, 86, 0.5], [26, 83, 0.5], [26.5, 86, 0.5], [27, 91, 1], [28, 90, 0.5], [28.5, 86, 0.5], [29, 81, 1.5], [31, 86, 0.5], [31.5, 90, 0.5],
      [32, 91, 1], [33, 88, 0.5], [33.5, 83, 1.5], [35, 79, 0.5], [35.5, 83, 0.5], [36, 84, 1], [37, 88, 1], [38, 91, 1.5], [39.5, 88, 0.5],
      [40, 86, 1], [41, 83, 0.5], [41.5, 86, 1.5], [43, 91, 1], [44, 90, 1], [45, 87, 0.5], [45.5, 83, 1.5], [47, 78, 0.5],
    ],
    drums: 12,
    chimes: [7.6, 9.2, 10.6],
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
