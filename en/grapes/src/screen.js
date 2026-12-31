// Code-art screen: the figure above and the source that draws it below,
// on one 1080x1920 canvas. draw(t) paints any moment; nothing is kept between frames.
import { RAMP, assemble, frame, functionsOf, project } from './engine.js';

export const W = 1080; export const H = 1920;
const ART = 1246; const CELL = { cellW: 7, cellH: 10 };
const GRID = { ...CELL, cols: Math.ceil(W / CELL.cellW), rows: Math.ceil(ART / CELL.cellH) };
const LINE = 35; const FONT = 20; const CODE_TOP = ART + 74;
const LETTER = 0.6; // the width of a JetBrains Mono letter, in font sizes
/** Where a centred text goes: it moves up when it would touch the handle, at the bottom left. */
export const clearOf = (handle, { text, size, y }) => (
  Math.abs(y - (ART - 34)) < (size + 26) / 2 && (W - text.length * size * LETTER) / 2 < 42 + handle.length * 26 * LETTER ? ART - 62 - size / 2 : y);
const MONO = '"JetBrains Mono", monospace';

const WORDS = /(\/\/.*$)|('[^']*'|`[^`]*`)|\b(import|from|export|const|let|function|return|for|if|else|of|new|in)\b|\b(\d+\.?\d*)\b|\b(\w+)(?=\()/g;

function pieces(line, c) {
  const out = []; let last = 0;
  for (const m of line.matchAll(WORDS)) {
    if (m.index > last) out.push([line.slice(last, m.index), c.text]);
    out.push([m[0], m[1] ? c.textSubtle : m[2] ? c.textMuted : m[3] ? c.accentStrong : c.highlight]);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push([line.slice(last), c.text]);
  return out;
}

// One alpha mask per letter of the ramp, drawn once with the code font.
function masks() {
  const c = document.createElement('canvas'); c.width = CELL.cellW; c.height = CELL.cellH;
  const g = c.getContext('2d', { willReadFrequently: true });
  return [...RAMP].map((ch) => {
    g.clearRect(0, 0, c.width, c.height);
    g.font = `700 11px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = 'white';
    g.fillText(ch, c.width / 2, c.height - 1.5);
    const { data } = g.getImageData(0, 0, c.width, c.height);
    return Float32Array.from({ length: c.width * c.height }, (_, i) => data[i * 4 + 3] / 255);
  });
}

export function createScreen(canvas, { piece, source, colors, handle, language = 'es-ES', glow = 0.5 }) {
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  const scene = assemble(piece);
  const art = document.createElement('canvas'); art.width = W; art.height = ART;
  const ag = art.getContext('2d');
  const soft = document.createElement('canvas'); soft.width = W / 6; soft.height = Math.round(ART / 6);
  const sg = soft.getContext('2d');
  const ink = masks();
  const lines = source.replace(/\s+$/, '').split(/\r?\n/);
  const where = functionsOf(source);
  const cues = [
    ...piece.parts.flatMap((p) => [
      { at: p.at, fn: p.make.name, label: p.label },
      ...(p.then ? [{ at: p.at + 0.9, fn: p.then, label: p.label }] : []),
    ]),
    ...(piece.after ?? []),
  ].sort((a, b) => a.at - b.at);

  function letters(t) {
    const f = frame(scene, t, GRID);
    const image = ag.createImageData(W, ART);
    const px = image.data;
    for (let r = 0; r < f.rows; r += 1) for (let c = 0; c < f.cols; c += 1) {
      const i = r * f.cols + c;
      if (!f.glyph[i]) continue;
      const mask = ink[f.glyph[i] - 1];
      for (let y = 0; y < CELL.cellH; y += 1) for (let x = 0; x < CELL.cellW; x += 1) {
        const X = c * CELL.cellW + x; const Y = r * CELL.cellH + y;
        const a = mask[y * CELL.cellW + x];
        if (!a || X >= W || Y >= ART) continue;
        const o = (Y * W + X) * 4;
        px[o] = f.color[i * 3]; px[o + 1] = f.color[i * 3 + 1]; px[o + 2] = f.color[i * 3 + 2]; px[o + 3] = a * 255;
      }
    }
    ag.putImageData(image, 0, 0);
    g.drawImage(art, 0, 0);
    if (glow > 0) {
      sg.clearRect(0, 0, soft.width, soft.height);
      sg.filter = 'blur(4px)'; sg.drawImage(art, 0, 0, soft.width, soft.height); sg.filter = 'none';
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = glow;
      g.imageSmoothingQuality = 'high'; g.drawImage(soft, 0, 0, W, ART); g.restore();
    }
    return f.landed;
  }

  // The line that is running: each cue walks through its own function until the next one starts.
  function lineAt(t) {
    const first = cues[0].at;
    const k = t < first ? cues.length - 1 : cues.findLastIndex((q) => q.at <= t);
    const cue = cues[k];
    const from = t < first ? 0 : cue.at;
    const until = t < first ? first : cues[k + 1]?.at ?? piece.seconds;
    const [a, b] = where[cue.fn] ?? [0, 0];
    return { cue, line: Math.min(b, a + Math.floor(((t - from) / Math.min(until - from, 4)) * (b - a + 1))) };
  }

  // The scroll follows the average of the last half second of running lines, so it glides without memory.
  function scrollAt(t) {
    let sum = 0;
    for (let i = 0; i < 16; i += 1) sum += lineAt(Math.max(0, t - i * 0.035)).line;
    return Math.max(0, sum / 16 - 6);
  }

  function editor(t, landed) {
    const { cue, line } = lineAt(t);
    g.fillStyle = colors.background; g.fillRect(0, ART, W, H - ART);
    g.fillStyle = colors.surface; g.fillRect(0, ART, W, 56);
    g.fillStyle = colors.accentStrong; g.fillRect(0, ART, 6, 56);
    g.textBaseline = 'middle'; g.font = `700 24px ${MONO}`;
    g.fillStyle = colors.text; g.textAlign = 'left';
    g.fillText(piece.file, 30, ART + 29);
    const w = g.measureText(piece.file).width;
    g.font = `400 22px ${MONO}`; g.fillStyle = colors.highlight; g.fillText(`${cue.fn}()`, 30 + w + 22, ART + 29);
    g.textAlign = 'right'; g.fillStyle = colors.textMuted;
    g.fillText(`${landed.toLocaleString(language)} ${language.startsWith('es') ? 'puntos' : 'points'}`, W - 30, ART + 29);
    g.save(); g.beginPath(); g.rect(0, ART + 56, W, H - ART - 56); g.clip();
    const top = scrollAt(t);
    const y = (i) => CODE_TOP + (i - top) * LINE + LINE / 2;
    g.fillStyle = colors.accentDeep; g.globalAlpha = 0.85; g.fillRect(0, y(line) - LINE / 2, W, LINE);
    for (let i = Math.max(0, Math.floor(top) - 1); i < lines.length && y(i) < H + LINE; i += 1) {
      g.globalAlpha = i === line ? 1 : 0.78;
      g.textAlign = 'right'; g.font = `400 18px ${MONO}`; g.fillStyle = colors.textSubtle; g.fillText(String(i + 1), 56, y(i));
      g.textAlign = 'left'; g.font = `500 ${FONT}px ${MONO}`;
      let x = 78;
      for (const [text, color] of pieces(lines[i], colors)) { g.fillStyle = color; g.fillText(text, x, y(i)); x += g.measureText(text).width; }
    }
    g.restore();
  }

  function draw(t) {
    g.globalAlpha = 1; g.fillStyle = colors.background; g.fillRect(0, 0, W, ART);
    const landed = letters(t);
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `700 26px ${MONO}`; g.fillStyle = colors.textMuted;
    g.fillText(handle, 30, ART - 34);
    for (const s of piece.texts?.(t) ?? []) {
      const [x, y] = s.on ? project(piece, t, s.on, W, ART) : [W / 2, clearOf(handle, s)];
      g.save(); g.translate(x, y); g.rotate(s.turn ?? 0); g.globalAlpha = s.alpha ?? 1; g.textAlign = 'center';
      g.font = `700 ${s.size}px ${MONO}`; g.fillStyle = s.color ?? colors.text; g.fillText(s.text, 0, 0); g.restore();
    }
    editor(t, landed);
  }
  return { draw, seconds: piece.seconds, points: scene.total };
}
