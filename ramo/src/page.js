import { createScreen } from './screen.js';
import { piece } from './pieces/bouquet.js';

export async function play({ source, brand }) {
  await Promise.all([400, 500, 700].map((w) => document.fonts.load(`${w} 22px "JetBrains Mono"`)));
  const canvas = document.getElementById('screen');
  const screen = createScreen(canvas, { piece, source, colors: brand.colors, handle: brand.handle, glow: 0.5 });
  let start = performance.now();
  const loop = (now) => {
    screen.draw((Math.max(0, now - start) / 1000) % screen.seconds);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
