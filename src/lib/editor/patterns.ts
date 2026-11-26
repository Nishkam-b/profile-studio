// Procedural, resolution-independent background patterns.
// Deterministic (seeded) so preview and export always match.
import type { PatternId } from "./types";

export const PATTERNS: { id: PatternId; label: string }[] = [
  { id: "dots", label: "Dots" },
  { id: "grid", label: "Grid" },
  { id: "waves", label: "Waves" },
  { id: "lines", label: "Lines" },
  { id: "geometric", label: "Geometric" },
  { id: "noise", label: "Noise" },
  { id: "abstract", label: "Abstract" },
  { id: "squiggles", label: "Squiggles" },
  { id: "confetti", label: "Confetti" },
  { id: "stars", label: "Stars" },
];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Draw a pattern into the rect (x, y, w, h). `unit` is the size of 1/1000 of the canvas short side.
 */
export function drawPattern(
  ctx: CanvasRenderingContext2D,
  id: PatternId,
  x: number,
  y: number,
  w: number,
  h: number,
  unit: number,
  color: string,
  scale: number,
  opacity: number,
) {
  const t = 70 * unit * scale; // tile size
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const rand = rng(1337);

  switch (id) {
    case "dots": {
      const r = t * 0.12;
      for (let yy = y; yy < y + h + t; yy += t) {
        const row = Math.round((yy - y) / t);
        for (let xx = x + (row % 2 ? t / 2 : 0); xx < x + w + t; xx += t) {
          ctx.beginPath();
          ctx.arc(xx, yy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "grid": {
      ctx.lineWidth = Math.max(1, t * 0.03);
      for (let xx = x; xx < x + w + t; xx += t) {
        ctx.beginPath();
        ctx.moveTo(xx, y);
        ctx.lineTo(xx, y + h);
        ctx.stroke();
      }
      for (let yy = y; yy < y + h + t; yy += t) {
        ctx.beginPath();
        ctx.moveTo(x, yy);
        ctx.lineTo(x + w, yy);
        ctx.stroke();
      }
      break;
    }
    case "waves": {
      ctx.lineWidth = t * 0.09;
      const amp = t * 0.22;
      for (let yy = y - t; yy < y + h + t; yy += t * 0.55) {
        ctx.beginPath();
        for (let xx = x - t; xx <= x + w + t; xx += t / 12) {
          const py = yy + Math.sin(((xx - x) / t) * Math.PI) * amp;
          if (xx === x - t) ctx.moveTo(xx, py);
          else ctx.lineTo(xx, py);
        }
        ctx.stroke();
      }
      break;
    }
    case "lines": {
      ctx.lineWidth = t * 0.1;
      const d = w + h;
      for (let k = -h; k < d; k += t * 0.5) {
        ctx.beginPath();
        ctx.moveTo(x + k, y);
        ctx.lineTo(x + k + h, y + h);
        ctx.stroke();
      }
      break;
    }
    case "geometric": {
      const s = t * 1.2;
      for (let yy = y - s; yy < y + h + s; yy += s) {
        for (let xx = x - s; xx < x + w + s; xx += s) {
          const v = rand();
          ctx.globalAlpha = opacity * (0.35 + rand() * 0.65);
          ctx.beginPath();
          if (v < 0.5) {
            ctx.moveTo(xx, yy);
            ctx.lineTo(xx + s, yy);
            ctx.lineTo(xx, yy + s);
          } else {
            ctx.moveTo(xx + s, yy);
            ctx.lineTo(xx + s, yy + s);
            ctx.lineTo(xx, yy + s);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
    case "noise": {
      const cell = Math.max(1, unit * 2.2);
      const count = Math.min(220000, Math.round((w * h) / (cell * cell) / 3));
      for (let i = 0; i < count; i++) {
        ctx.globalAlpha = opacity * rand() * 0.9;
        ctx.fillRect(x + rand() * w, y + rand() * h, cell, cell);
      }
      break;
    }
    case "abstract": {
      const n = 9;
      for (let i = 0; i < n; i++) {
        ctx.globalAlpha = opacity * (0.25 + rand() * 0.5);
        const cx = x + rand() * w;
        const cy = y + rand() * h;
        const r = (0.12 + rand() * 0.28) * Math.min(w, h) * scale;
        ctx.beginPath();
        if (i % 3 === 0) {
          ctx.lineWidth = r * 0.12;
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.arc(cx, cy, r * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "squiggles": {
      ctx.lineWidth = t * 0.08;
      const s = t * 1.6;
      for (let yy = y - s; yy < y + h + s; yy += s) {
        for (let xx = x - s; xx < x + w + s; xx += s) {
          const ox = xx + rand() * s * 0.6;
          const oy = yy + rand() * s * 0.6;
          const ang = rand() * Math.PI;
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(ang);
          ctx.beginPath();
          for (let k = 0; k <= 16; k++) {
            const px = (k / 16) * s * 0.55;
            const py = Math.sin((k / 16) * Math.PI * 3) * s * 0.08;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();
        }
      }
      break;
    }
    case "confetti": {
      const s = t * 0.9;
      for (let yy = y - s; yy < y + h + s; yy += s) {
        for (let xx = x - s; xx < x + w + s; xx += s) {
          ctx.save();
          ctx.translate(xx + rand() * s, yy + rand() * s);
          ctx.rotate(rand() * Math.PI);
          ctx.globalAlpha = opacity * (0.5 + rand() * 0.5);
          if (rand() < 0.5) ctx.fillRect(-s * 0.12, -s * 0.04, s * 0.24, s * 0.08);
          else {
            ctx.beginPath();
            ctx.arc(0, 0, s * 0.06, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      break;
    }
    case "stars": {
      const s = t * 1.3;
      for (let yy = y - s; yy < y + h + s; yy += s) {
        for (let xx = x - s; xx < x + w + s; xx += s) {
          const r = s * (0.05 + rand() * 0.12);
          const cx = xx + rand() * s;
          const cy = yy + rand() * s;
          ctx.globalAlpha = opacity * (0.4 + rand() * 0.6);
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const rr = k % 2 === 0 ? r : r * 0.35;
            const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
            if (k === 0) ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
            else ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
  }
  ctx.restore();
}
