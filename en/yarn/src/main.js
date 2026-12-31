import { play } from './page.js';

const [source, brand] = await Promise.all([
  fetch('./pieces/yarn.js').then((r) => r.text()),
  fetch('./brand.json').then((r) => r.json()),
]);
play({ source, brand });
