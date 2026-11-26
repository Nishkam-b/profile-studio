// Pixel-level image operations. Pure functions: they always return new canvases
// and never touch their inputs, so the original upload is preserved.
import type { Adjustments, FilterId } from "./types";

export function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export function ctx2d(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D is not supported in this browser.");
  return ctx;
}

/** Downscale (never upscale) so the longest side is at most `maxSide`. */
export function scaleToMax(src: CanvasImageSource & { width: number; height: number }, maxSide: number): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const s = Math.min(1, maxSide / Math.max(w, h));
  const out = createCanvas(w * s, h * s);
  const ctx = ctx2d(out);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, out.width, out.height);
  return out;
}

/** Separable box blur on an RGBA buffer, repeated for a gaussian-like result. */
export function boxBlurRGBA(data: Uint8ClampedArray, w: number, h: number, radius: number, passes = 2, alphaOnly = false) {
  const r = Math.max(0, Math.round(radius));
  if (r < 1) return;
  const tmp = new Float32Array(Math.max(w, h) * 4);
  const chStart = alphaOnly ? 3 : 0;
  for (let p = 0; p < passes; p++) {
    // horizontal
    for (let y = 0; y < h; y++) {
      const row = y * w * 4;
      for (let ch = chStart; ch < 4; ch++) {
        let acc = 0;
        for (let i = -r; i <= r; i++) acc += data[row + Math.min(w - 1, Math.max(0, i)) * 4 + ch];
        for (let x = 0; x < w; x++) {
          tmp[x * 4 + ch] = acc / (2 * r + 1);
          const add = Math.min(w - 1, x + r + 1);
          const sub = Math.max(0, x - r);
          acc += data[row + add * 4 + ch] - data[row + sub * 4 + ch];
        }
        for (let x = 0; x < w; x++) data[row + x * 4 + ch] = tmp[x * 4 + ch];
      }
    }
    // vertical
    for (let x = 0; x < w; x++) {
      for (let ch = chStart; ch < 4; ch++) {
        let acc = 0;
        for (let i = -r; i <= r; i++) acc += data[Math.min(h - 1, Math.max(0, i)) * w * 4 + x * 4 + ch];
        for (let y = 0; y < h; y++) {
          tmp[y * 4 + ch] = acc / (2 * r + 1);
          const add = Math.min(h - 1, y + r + 1);
          const sub = Math.max(0, y - r);
          acc += data[add * w * 4 + x * 4 + ch] - data[sub * w * 4 + x * 4 + ch];
        }
        for (let y = 0; y < h; y++) data[y * w * 4 + x * 4 + ch] = tmp[y * 4 + ch];
      }
    }
  }
}

/** Blur a whole image. Large radii are processed at reduced resolution for speed. */
export function blurCanvas(src: HTMLCanvasElement, radius: number): HTMLCanvasElement {
  if (radius < 0.5) return src;
  const factor = radius > 12 ? Math.min(8, radius / 6) : 1;
  const small = createCanvas(src.width / factor, src.height / factor);
  const sctx = ctx2d(small);
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(src, 0, 0, small.width, small.height);
  const img = sctx.getImageData(0, 0, small.width, small.height);
  boxBlurRGBA(img.data, small.width, small.height, radius / factor, 3);
  sctx.putImageData(img, 0, 0);
  if (factor === 1) return small;
  const out = createCanvas(src.width, src.height);
  const octx = ctx2d(out);
  octx.imageSmoothingQuality = "high";
  octx.drawImage(small, 0, 0, out.width, out.height);
  return out;
}

/** Combine the photo with a refined matte → RGBA cut-out (photo stays untouched). */
export function composeCutout(
  photo: HTMLCanvasElement,
  mask: HTMLCanvasElement,
  opts: { contrast: number; shift: number; feather: number },
): HTMLCanvasElement {
  const w = photo.width;
  const h = photo.height;
  const out = createCanvas(w, h);
  const octx = ctx2d(out);
  octx.drawImage(photo, 0, 0);
  const img = octx.getImageData(0, 0, w, h);

  const m = createCanvas(w, h);
  const mctx = ctx2d(m);
  mctx.imageSmoothingQuality = "high";
  mctx.drawImage(mask, 0, 0, w, h);
  const md = mctx.getImageData(0, 0, w, h);
  if (opts.feather > 0) boxBlurRGBA(md.data, w, h, (opts.feather / 10) * Math.max(1, w / 400), 2, true);

  const k = 1 + opts.contrast / 15;
  const shift = opts.shift / 100;
  const identity = opts.contrast === 0 && opts.shift === 0;
  const d = img.data;
  const a = md.data;
  for (let i = 3; i < d.length; i += 4) {
    let v = a[i] / 255;
    if (!identity) v = Math.min(1, Math.max(0, (v - 0.5 + shift) * k + 0.5));
    d[i] = v * 255;
  }
  octx.putImageData(img, 0, 0);
  return out;
}

export function adjustmentsAreIdentity(a: Adjustments, filter: FilterId, strength: number) {
  return (
    a.brightness === 0 &&
    a.contrast === 0 &&
    a.saturation === 0 &&
    a.exposure === 0 &&
    a.temperature === 0 &&
    a.sharpness === 0 &&
    a.blur === 0 &&
    (filter === "none" || strength === 0)
  );
}

type Rgb = [number, number, number];
const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

function filterPixel(id: FilterId, r: number, g: number, b: number): Rgb {
  switch (id) {
    case "bw": {
      const l = (luma(r, g, b) - 128) * 1.08 + 128;
      return [l, l, l];
    }
    case "noir": {
      const l = (luma(r, g, b) - 128) * 1.45 + 120;
      return [l, l, l];
    }
    case "warm":
      return [r * 1.07 + 8, g * 1.01 + 2, b * 0.86];
    case "cool":
      return [r * 0.9, g * 0.99 + 2, b * 1.08 + 10];
    case "natural": {
      const l = luma(r, g, b);
      const s = 1.08;
      return [(l + (r - l) * s - 128) * 1.04 + 131, (l + (g - l) * s - 128) * 1.04 + 129, (l + (b - l) * s - 128) * 1.04 + 126];
    }
    case "vivid": {
      const l = luma(r, g, b);
      const s = 1.38;
      return [(l + (r - l) * s - 128) * 1.1 + 128, (l + (g - l) * s - 128) * 1.1 + 128, (l + (b - l) * s - 128) * 1.1 + 128];
    }
    case "fade": {
      const l = luma(r, g, b);
      const s = 0.78;
      return [(l + (r - l) * s) * 0.84 + 34, (l + (g - l) * s) * 0.84 + 30, (l + (b - l) * s) * 0.84 + 36];
    }
    default:
      return [r, g, b];
  }
}

/** Non-destructive colour + detail adjustments. Returns a new canvas. */
export function applyAdjustments(src: HTMLCanvasElement, a: Adjustments, filter: FilterId, strength: number): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const out = createCanvas(w, h);
  const ctx = ctx2d(out);
  ctx.drawImage(src, 0, 0);
  if (adjustmentsAreIdentity(a, filter, strength)) return out;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  const expo = Math.pow(2, (a.exposure / 100) * 1.5);
  const bright = a.brightness * 0.7;
  const c = a.contrast / 100;
  const cf = c >= 0 ? 1 + c * 1.2 : 1 + c * 0.85;
  const sat = 1 + a.saturation / 100;
  const temp = a.temperature * 0.32;
  const fs = filter === "none" ? 0 : strength / 100;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    let r = d[i] * expo + bright + temp;
    let g = d[i + 1] * expo + bright + temp * 0.1;
    let b = d[i + 2] * expo + bright - temp;
    r = (r - 128) * cf + 128;
    g = (g - 128) * cf + 128;
    b = (b - 128) * cf + 128;
    if (sat !== 1) {
      const l = luma(r, g, b);
      r = l + (r - l) * sat;
      g = l + (g - l) * sat;
      b = l + (b - l) * sat;
    }
    if (fs > 0) {
      const [fr, fg, fb] = filterPixel(filter, r, g, b);
      r += (fr - r) * fs;
      g += (fg - g) * fs;
      b += (fb - b) * fs;
    }
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }

  if (a.sharpness > 0) {
    const blurred = new Uint8ClampedArray(d);
    boxBlurRGBA(blurred, w, h, Math.max(1, w / 900), 1);
    const amt = (a.sharpness / 100) * 1.6;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = d[i] + (d[i] - blurred[i]) * amt;
      d[i + 1] = d[i + 1] + (d[i + 1] - blurred[i + 1]) * amt;
      d[i + 2] = d[i + 2] + (d[i + 2] - blurred[i + 2]) * amt;
    }
  }
  if (a.blur > 0) boxBlurRGBA(d, w, h, (a.blur / 100) * (Math.max(w, h) / 60), 3);

  ctx.putImageData(img, 0, 0);
  return out;
}
