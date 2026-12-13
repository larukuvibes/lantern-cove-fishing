// Lantern Cove — the painted canvas, part one: shared paint helpers and
// every fish, drawn from species parameters. scene.js paints the cove
// itself (sky, water, dock, angler, rod and line) and hud.js paints the
// panels and gauges. No images, no fonts to load, anywhere.

(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});
  const { sceneryRandom } = LC; // random.js

// Panel geometry, shared with main.js so clicks land where buttons are drawn.
const LAYOUT = {
  shopPanel: { x: 918, y: 84, w: 338, h: 520 },
  shopRowY: [196, 330, 464],
  shopRowH: 122,
  logbookPanel: { x: 190, y: 96, w: 900, h: 608 },
  hudButtons: {
    shop: { x: 1012, y: 12, w: 118, h: 40 },
    logbook: { x: 1142, y: 12, w: 118, h: 40 },
  },
};

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 700, maxWidth = 0) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  if (maxWidth > 0) ctx.fillText(str, x, y, maxWidth);
  else ctx.fillText(str, x, y);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [r1, g1, b1] = p(c1);
  const [r2, g2, b2] = p(c2);
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
}

// ---------------------------------------------------------------- fish art

function bodyPath(ctx, len, hgt) {
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.bezierCurveTo(len * 0.34, -hgt * 0.58, -len * 0.12, -hgt * 0.62, -len * 0.42, -hgt * 0.16);
  ctx.bezierCurveTo(-len * 0.5, 0, -len * 0.42, hgt * 0.16, -len * 0.12, hgt * 0.6);
  ctx.bezierCurveTo(len * 0.2, hgt * 0.58, len * 0.4, hgt * 0.34, len * 0.52, 0);
  ctx.closePath();
}

function drawPattern(ctx, species, len, hgt, time) {
  ctx.save();
  bodyPath(ctx, len, hgt);
  ctx.clip();
  ctx.fillStyle = species.patternColor;
  if (species.pattern === 'stripes') {
    ctx.globalAlpha = 0.75;
    for (let i = 0; i < 5; i++) {
      const x = -len * 0.34 + i * len * 0.17;
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.045, hgt * 0.62, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'spots' || species.pattern === 'speckle') {
    const rng = sceneryRandom(species.id, 7);
    const n = species.pattern === 'spots' ? 14 : 42;
    ctx.globalAlpha = species.pattern === 'spots' ? 0.8 : 0.5;
    for (let i = 0; i < n; i++) {
      const x = rng.range(-len * 0.42, len * 0.44);
      const y = rng.range(-hgt * 0.42, hgt * 0.42);
      ctx.beginPath();
      ctx.arc(x, y, rng.range(2, species.pattern === 'spots' ? 6 : 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'blotch') {
    ctx.globalAlpha = 0.85;
    const rng = sceneryRandom(species.id, 11);
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(rng.range(-len * 0.38, len * 0.4), rng.range(-hgt * 0.34, hgt * 0.3),
        rng.range(len * 0.07, len * 0.15), rng.range(hgt * 0.16, hgt * 0.3), rng.range(0, 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'band') {
    ctx.globalAlpha = 0.9;
    ctx.fillRect(len * 0.08, -hgt * 0.62, len * 0.13, hgt * 1.24);
    ctx.globalAlpha = 0.45;
    ctx.fillRect(-len * 0.3, -hgt * 0.62, len * 0.07, hgt * 1.24);
  } else if (species.pattern === 'glow') {
    const pulse = 0.65 + Math.sin(time * 3) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.shadowColor = species.patternColor;
    ctx.shadowBlur = 14;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.36 + i * len * 0.15, Math.sin(i * 1.4) * hgt * 0.14, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

// Draw one species centred at (x, y). `length` is nose-to-tail in pixels;
// angle/flip let it thrash on the line or cruise as an underwater shadow.
function drawFish(ctx, species, x, y, length, options = {}) {
  const { angle = 0, flip = false, alpha = 1, silhouette = false, time = 0, flop = 0 } = options;
  const body = silhouette ? 'rgba(10, 18, 44, 0.55)' : species.body;
  const belly = silhouette ? 'rgba(10, 18, 44, 0.4)' : species.belly;
  const fin = silhouette ? 'rgba(10, 18, 44, 0.5)' : species.fin;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  const len = length;
  const hgt = len * (species.shape === 'puffer' ? 0.78 : species.shape === 'ray' ? 0.5 : 0.42);

  if (species.shape === 'eel') {
    // A ribbon of tapering circles along a swimming sine wave, with a row
    // of glowing lantern dots down its spine.
    for (let i = 20; i >= 0; i--) {
      const t = i / 20;
      const px = lerp(len * 0.5, -len * 0.55, t);
      const py = Math.sin(time * 5 - t * 6 + flop) * hgt * 0.34 * t;
      const headTaper = 0.52 + 0.48 * Math.min(1, t * 3.2);
      const r = hgt * 0.27 * (1 - t * 0.74) * headTaper;
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(2, r), 0, Math.PI * 2);
      ctx.fill();
    }
    if (!silhouette) {
      ctx.fillStyle = species.patternColor;
      ctx.shadowColor = species.patternColor;
      ctx.shadowBlur = 10;
      for (let i = 2; i <= 18; i += 3) {
        const t = i / 20;
        const px = lerp(len * 0.5, -len * 0.55, t);
        const py = Math.sin(time * 5 - t * 6 + flop) * hgt * 0.34 * t;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
    if (!silhouette) drawLanternLure(ctx, len, hgt, time);
    drawEye(ctx, len * 0.42, -hgt * 0.1, len, silhouette);
    ctx.restore();
    return;
  }

  if (species.shape === 'ray') {
    const flap = Math.sin(time * 3.2 + flop) * hgt * 0.34;
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(len * 0.52, 0);
    ctx.quadraticCurveTo(len * 0.05, -hgt * 1.15 - flap, -len * 0.46, -hgt * 0.28);
    ctx.quadraticCurveTo(-len * 0.2, 0, -len * 0.46, hgt * 0.28);
    ctx.quadraticCurveTo(len * 0.05, hgt * 1.15 + flap, len * 0.52, 0);
    ctx.fill();
    ctx.strokeStyle = fin;
    ctx.lineWidth = Math.max(2, len * 0.02);
    ctx.beginPath();
    ctx.moveTo(-len * 0.44, 0);
    ctx.quadraticCurveTo(-len * 0.8, Math.sin(time * 4 + flop) * hgt * 0.4, -len * 1.05, hgt * 0.3);
    ctx.stroke();
    if (!silhouette) {
      ctx.fillStyle = species.patternColor;
      ctx.globalAlpha = alpha * 0.85;
      const rng = sceneryRandom(species.id, 3);
      for (let i = 0; i < 16; i++) {
        ctx.beginPath();
        ctx.arc(rng.range(-len * 0.35, len * 0.4), rng.range(-hgt * 0.7, hgt * 0.7), rng.range(2, 5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = alpha;
    }
    drawEye(ctx, len * 0.38, -hgt * 0.14, len, silhouette);
    ctx.restore();
    return;
  }

  // Tail fin first, wagging with the flop phase.
  const wag = Math.sin(time * 7 + flop) * hgt * 0.22;
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.4, 0);
  ctx.quadraticCurveTo(-len * 0.62, -hgt * 0.55 + wag, -len * 0.7, -hgt * 0.62 + wag);
  ctx.quadraticCurveTo(-len * 0.58, wag * 0.5, -len * 0.7, hgt * 0.62 + wag);
  ctx.quadraticCurveTo(-len * 0.6, hgt * 0.4 + wag, -len * 0.4, 0);
  ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -hgt * 0.44);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.92, len * 0.24, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.3, -len * 0.18, -hgt * 0.44);
  ctx.fill();
  if (species.shape === 'koi' || species.shape === 'leviathan') {
    // Flowing veil fins for the fancy ones.
    ctx.globalAlpha = alpha * 0.75;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.05, side * hgt * 0.3);
      ctx.quadraticCurveTo(-len * 0.2, side * hgt * 1.05, -len * 0.44, side * hgt * 0.95);
      ctx.quadraticCurveTo(-len * 0.18, side * hgt * 0.5, len * 0.05, side * hgt * 0.3);
      ctx.fill();
    }
    ctx.globalAlpha = alpha;
  }

  // Body with a pale belly gradient.
  const grad = ctx.createLinearGradient(0, -hgt * 0.6, 0, hgt * 0.6);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  bodyPath(ctx, len, hgt);
  ctx.fillStyle = grad;
  ctx.fill();
  if (!silhouette) drawPattern(ctx, species, len, hgt, time);

  if (species.shape === 'puffer' && !silhouette) {
    ctx.strokeStyle = fin;
    ctx.lineWidth = 2;
    const rng = sceneryRandom(species.id, 5);
    for (let i = 0; i < 26; i++) {
      const a = rng.range(0, Math.PI * 2);
      const px = Math.cos(a) * len * 0.4;
      const py = Math.sin(a) * hgt * 0.44;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9);
      ctx.stroke();
    }
  }
  if (species.shape === 'leviathan' && !silhouette) {
    // Antlers, whiskers and the namesake lantern on a stalk.
    ctx.strokeStyle = '#e8d5ae';
    ctx.lineWidth = Math.max(2.5, len * 0.016);
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.34, side * hgt * 0.2);
      ctx.quadraticCurveTo(len * 0.2, side * hgt * 0.85, len * 0.02, side * hgt * 1.05);
      ctx.moveTo(len * 0.2, side * hgt * 0.72);
      ctx.lineTo(len * 0.3, side * hgt * 1.05);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(len * 0.5, side * hgt * 0.12);
      ctx.quadraticCurveTo(len * 0.78, side * hgt * 0.4, len * 0.95, side * hgt * 0.22 + Math.sin(time * 2.4) * 4);
      ctx.stroke();
    }
    drawLanternLure(ctx, len, hgt, time);
  }

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.ellipse(len * 0.12, hgt * 0.22, len * 0.11, hgt * 0.17, 0.7 + Math.sin(time * 8 + flop) * 0.25, 0, Math.PI * 2);
  ctx.fill();
  if (!silhouette) {
    ctx.strokeStyle = 'rgba(20, 16, 40, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, hgt * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(len * 0.47, hgt * 0.08, len * 0.035, 0.4, 2.4);
    ctx.stroke();
  }
  drawEye(ctx, len * 0.36, -hgt * 0.16, len, silhouette);
  ctx.restore();
}

function drawEye(ctx, x, y, len, silhouette) {
  if (silhouette) return;
  const r = Math.max(2.4, len * 0.032);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y, r * 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1430';
  ctx.beginPath();
  ctx.arc(x + r * 0.3, y, r * 0.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + r * 0.55, y - r * 0.35, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawLanternLure(ctx, len, hgt, time) {
  const sway = Math.sin(time * 2.6) * 5;
  ctx.strokeStyle = 'rgba(29, 20, 48, 0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(len * 0.4, -hgt * 0.3);
  ctx.quadraticCurveTo(len * 0.55, -hgt * 0.95, len * 0.72 + sway, -hgt * 0.8);
  ctx.stroke();
  const lx = len * 0.72 + sway;
  const ly = -hgt * 0.72;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
  glow.addColorStop(0, 'rgba(255, 220, 130, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 184, 77, 0.55)');
  glow.addColorStop(1, 'rgba(255, 184, 77, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.ellipse(lx, ly, 7, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b85c1e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// Shared with scene.js and hud.js so every panel is painted the same way.
  Object.assign(LC, { LAYOUT, drawFish, rr, text, lerp, mixColor, FONT });
})();
