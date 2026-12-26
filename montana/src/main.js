import { play } from './page.js';

const [source, brand] = await Promise.all([
  fetch('./pieces/mountain.js').then((r) => r.text()),
  fetch('./brand.json').then((r) => r.json()),
]);
play({ source, brand });
