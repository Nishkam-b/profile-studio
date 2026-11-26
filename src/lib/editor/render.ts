// The canvas renderer. One pure function draws the finished composition for any
// output size, so the live preview, template thumbnails and exports are identical.
import { createCanvas, ctx2d } from "./imageOps";
import { drawPattern } from "./patterns";
import type { Doc, Fill, ShapeId } from "./types";

export type RenderInput = {
  doc: Doc;
  subject: HTMLCanvasElement | null; // adjusted subject (cut-out or original photo)
  subjectHasAlpha: boolean;
  photoBg: HTMLCanvasElement | null; // pre-blurred photo for the "photo" fill
  bgImage: HTMLCanvasElement | null; // pre-blurred custom background upload
  transparentBackground?: boolean;
};

export type Layout = { u: number; W: number; H: number; cx: number; cy: number; bw: number; bh: number; x: number; y: number };

export function computeLayout(doc: Doc, W: number, H: number): Layout {
  const short = Math.min(W, H);
  const pad = doc.padding * short;
  const fullW = W - 2 * pad;
  const fullH = H - 2 * pad;
  let bw = fullW;
  let bh = fullH;
  if (doc.shape === "circle" || doc.shape === "hexagon") bw = bh = Math.min(fullW, fullH);
  return { u: short / 1000, W, H, cx: W / 2, cy: H / 2, bw, bh, x: W / 2 - bw / 2, y: H / 2 - bh / 2 };
}

/** Builds the shape path, offset outward by `d` pixels (negative = inward). */
export function shapePath(ctx: CanvasRenderingContext2D, shape: ShapeId, L: Layout, d = 0) {
  const { cx, cy, bw, bh } = L;
  switch (shape) {
    case "circle": {
      ctx.arc(cx, cy, Math.max(0.1, Math.min(bw, bh) / 2 + d), 0, Math.PI * 2);
      break;
    }
    case "square": {
      ctx.rect(cx - bw / 2 - d, cy - bh / 2 - d, Math.max(0.1, bw + 2 * d), Math.max(0.1, bh + 2 * d));
      break;
    }
    case "rounded": {
      const w = Math.max(0.1, bw + 2 * d);
      const h = Math.max(0.1, bh + 2 * d);
      const r = Math.max(0, Math.min(bw, bh) * 0.2 + d);
      ctx.roundRect(cx - w / 2, cy - h / 2, w, h, Math.min(r, Math.min(w, h) / 2));
      break;
    }
    case "hexagon": {
      const R = Math.max(0.1, Math.min(bw, bh) / 2 + d / Math.cos(Math.PI / 6));
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const px = cx + Math.cos(a) * R;
        const py = cy + Math.sin(a) * R;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
  }
}

function linearGradientFor(ctx: CanvasRenderingContext2D, angleDeg: number, x: number, y: number, w: number, h: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const half = (Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))) / 2;
  return ctx.createLinearGradient(cx - Math.cos(a) * half, cy - Math.sin(a) * half, cx + Math.cos(a) * half, cy + Math.sin(a) * half);
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, w: number, h: number, zoom = 1, ox = 0, oy = 0) {
  const s = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.drawImage(img, x + w / 2 - dw / 2 + ox * w, y + h / 2 - dh / 2 + oy * h, dw, dh);
}

export function drawFill(ctx: CanvasRenderingContext2D, fill: Fill, x: number, y: number, w: number, h: number, u: number, input: RenderInput) {
  ctx.save();
  switch (fill.type) {
    case "none":
      break;
    case "solid":
      ctx.fillStyle = fill.color;
      ctx.fillRect(x, y, w, h);
      break;
    case "gradient": {
      const g =
        fill.kind === "radial"
          ? ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.hypot(w, h) / 2)
          : linearGradientFor(ctx, fill.angle, x, y, w, h);
      const stops = [...fill.stops].sort((a, b) => a.pos - b.pos);
      for (const s of stops) g.addColorStop(Math.min(1, Math.max(0, s.pos)), s.color);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      break;
    }
    case "pattern":
      ctx.fillStyle = fill.background;
      ctx.fillRect(x, y, w, h);
      drawPattern(ctx, fill.pattern, x, y, w, h, u, fill.color, fill.scale, fill.opacity);
      break;
    case "image":
      if (input.bgImage) drawCover(ctx, input.bgImage, x, y, w, h, fill.zoom, fill.x, fill.y);
      else {
        ctx.fillStyle = "#EDE9FE";
        ctx.fillRect(x, y, w, h);
      }
      break;
    case "photo":
      if (input.photoBg) drawCover(ctx, input.photoBg, x, y, w, h, 1.08);
      break;
  }
  ctx.restore();
}

const silhouetteCache = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();
function silhouette(src: HTMLCanvasElement, color: string) {
  let m = silhouetteCache.get(src);
  if (!m) {
    m = new Map();
    silhouetteCache.set(src, m);
  }
  const hit = m.get(color);
  if (hit) return hit;
  const c = createCanvas(src.width, src.height);
  const x = ctx2d(c);
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  m.set(color, c);
  return c;
}

export function subjectRect(doc: Doc, L: Layout, iw: number, ih: number) {
  const base = Math.max(L.bw / iw, L.bh / ih) * doc.subject.scale;
  return { w: iw * base, h: ih * base, cx: L.cx + doc.subject.x * L.bw, cy: L.cy + doc.subject.y * L.bh };
}

function drawSubject(ctx: CanvasRenderingContext2D, input: RenderInput, L: Layout, withEffects: boolean) {
  const { doc, subject } = input;
  if (!subject) return;
  const r = subjectRect(doc, L, subject.width, subject.height);
  const fx = doc.effects;
  const place = (img: HTMLCanvasElement, ox = 0, oy = 0) => {
    ctx.save();
    ctx.translate(r.cx + ox, r.cy + oy);
    ctx.rotate((doc.subject.rotation * Math.PI) / 180);
    if (doc.subject.flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -r.w / 2, -r.h / 2, r.w, r.h);
    ctx.restore();
  };

  ctx.save();
  ctx.globalAlpha = doc.adjustments.opacity / 100;
  if (withEffects && input.subjectHasAlpha && fx.subjectOutline > 0) {
    const sil = silhouette(subject, fx.subjectOutlineColor);
    const rad = fx.subjectOutline * L.u;
    const steps = 24;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      place(sil, Math.cos(a) * rad, Math.sin(a) * rad);
    }
  }
  if (withEffects && input.subjectHasAlpha && fx.subjectShadow > 0) {
    const s = fx.subjectShadow / 100;
    ctx.shadowColor = `rgba(10, 6, 25, ${0.25 + s * 0.4})`;
    ctx.shadowBlur = (12 + 50 * s) * L.u;
    ctx.shadowOffsetY = (6 + 18 * s) * L.u;
  }
  place(subject);
  ctx.restore();
}

/** Cast a shadow/glow of the shape only outside the shape (works with transparent fills too). */
function castOutside(ctx: CanvasRenderingContext2D, L: Layout, shape: ShapeId, color: string, blur: number, dx: number, dy: number, passes = 1) {
  const OFF = L.W * 3 + 2000;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, L.W, L.H);
  shapePath(ctx, shape, L, 0);
  ctx.clip("evenodd");
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = OFF + dx;
  ctx.shadowOffsetY = dy;
  ctx.translate(-OFF, 0);
  ctx.fillStyle = "#000";
  for (let i = 0; i < passes; i++) {
    ctx.beginPath();
    shapePath(ctx, shape, L, 0);
    ctx.fill();
  }
  ctx.restore();
}

function hexToRgba(hex: string, a: number) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return `rgba(0,0,0,${a})`;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function borderExtent(doc: Doc, u: number) {
  const b = doc.border;
  if (b.style === "none") return 0;
  return (b.gap + b.width) * u;
}

export function renderComposition(ctx: CanvasRenderingContext2D, W: number, H: number, input: RenderInput) {
  const { doc } = input;
  const L = computeLayout(doc, W, H);
  const { u } = L;
  const fx = doc.effects;
  const transparent = !!input.transparentBackground;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // 1. Area outside the shape
  if (!transparent && doc.outer.type !== "none") drawFill(ctx, doc.outer, 0, 0, W, H, u, input);

  // 2. Shape shadow + outer glow
  if (fx.shadow === "soft") {
    const s = fx.shadowStrength / 100;
    castOutside(ctx, L, doc.shape, hexToRgba(fx.shadowColor, 0.2 + 0.5 * s), (30 + 50 * s) * u, 0, (10 + 22 * s) * u);
  } else if (fx.shadow === "hard") {
    const s = fx.shadowStrength / 100;
    castOutside(ctx, L, doc.shape, hexToRgba(fx.shadowColor, 0.5 + 0.5 * s), 0, (8 + 22 * s) * u, (8 + 22 * s) * u);
  }
  if (fx.glow === "outer") {
    castOutside(ctx, L, doc.shape, hexToRgba(fx.glowColor, 0.85), (10 + fx.glowSize * 1.2) * u, 0, 0, 2);
  }

  // 3. Background + subject inside the shape
  ctx.save();
  ctx.beginPath();
  shapePath(ctx, doc.shape, L, 0);
  ctx.clip();
  if (!transparent) drawFill(ctx, doc.background, L.x, L.y, L.bw, L.bh, u, input);
  drawSubject(ctx, input, L, true);
  ctx.restore();

  // 4. Border
  const b = doc.border;
  if (b.style !== "none" && b.width > 0) {
    const dir = b.position === "outer" ? 1 : -1;
    const w = b.width * u;
    const gap = b.gap * u;
    ctx.save();
    if (b.style === "solid") ctx.strokeStyle = b.color;
    else {
      const g = linearGradientFor(ctx, b.angle, L.x - w, L.y - w, L.bw + 2 * w, L.bh + 2 * w);
      g.addColorStop(0, b.color);
      g.addColorStop(1, b.color2);
      ctx.strokeStyle = b.style === "double" && b.color === b.color2 ? b.color : g;
    }
    const rings = b.style === "double" ? [{ off: gap + w * 0.175, lw: w * 0.35 }, { off: gap + w * 0.825, lw: w * 0.35 }] : [{ off: gap + w / 2, lw: w }];
    for (const ring of rings) {
      ctx.lineWidth = ring.lw;
      ctx.beginPath();
      shapePath(ctx, doc.shape, L, dir * ring.off);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Neon glow ring
  if (fx.glow === "neon") {
    const ext = b.position === "outer" ? borderExtent(doc, u) : 0;
    const blur = (8 + fx.glowSize * 0.9) * u;
    ctx.save();
    ctx.strokeStyle = fx.glowColor;
    ctx.shadowColor = fx.glowColor;
    for (const [lw, bl] of [
      [10, blur * 1.6],
      [7, blur],
      [5, blur * 0.5],
    ] as const) {
      ctx.lineWidth = lw * u;
      ctx.shadowBlur = bl;
      ctx.beginPath();
      shapePath(ctx, doc.shape, L, ext + 4 * u);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2.2 * u;
    ctx.beginPath();
    shapePath(ctx, doc.shape, L, ext + 4 * u);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Subtle outline
  if (fx.outline) {
    ctx.save();
    ctx.strokeStyle = hexToRgba(fx.outlineColor, 0.28);
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    shapePath(ctx, doc.shape, L, (b.style !== "none" && b.position === "outer" ? borderExtent(doc, u) : 0) + 1.5 * u);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Pop-out: the upper half of the subject breaks out of the frame
  if (fx.popOut && input.subjectHasAlpha && input.subject) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, L.cy);
    ctx.clip();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    shapePath(ctx, doc.shape, L, 0);
    ctx.clip("evenodd");
    drawSubject(ctx, input, L, true);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Keep the subject's vertical offset within the photo's slack so a template or default
 * framing never reveals an empty strip (portraits get head-room, landscapes stay centred).
 */
export function fitSubjectToPhoto(doc: Doc, iw: number, ih: number): Doc {
  const L = computeLayout(doc, 1000, (1000 * doc.aspect.h) / doc.aspect.w);
  const r = subjectRect(doc, L, iw, ih);
  const slackY = Math.max(0, (r.h / L.bh - 1) / 2);
  const slackX = Math.max(0, (r.w / L.bw - 1) / 2);
  const y = Math.min(slackY, Math.max(-slackY, doc.subject.y));
  const x = Math.min(slackX, Math.max(-slackX, doc.subject.x));
  if (doc.effects.popOut || (y === doc.subject.y && x === doc.subject.x)) return doc;
  return { ...doc, subject: { ...doc.subject, x, y } };
}
