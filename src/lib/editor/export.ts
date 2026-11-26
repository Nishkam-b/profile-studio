// Export engine: renders only the finished composition (never the editor UI)
// at the requested size, then encodes it in the browser. No watermark.
"use client";
import { canvasToBlob } from "./assets";
import { createCanvas, ctx2d } from "./imageOps";
import { prepareInput } from "./pipeline";
import { renderComposition } from "./render";
import type { Assets, Doc } from "./types";

export type ExportFormat = "png" | "jpg" | "webp";

export type ExportOptions = {
  width: number;
  height: number;
  format: ExportFormat;
  quality: number; // 0..100 (JPG/WebP)
  transparent: boolean; // PNG/WebP only: drop background fills
};

export const MIME: Record<ExportFormat, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

const yieldFrame = () => new Promise((r) => setTimeout(r, 16));

export async function exportComposition(doc: Doc, assets: Assets | null, o: ExportOptions, onProgress?: (p: number, label: string) => void): Promise<Blob> {
  const W = Math.round(o.width);
  const H = Math.round(o.height);
  if (W < 16 || H < 16 || W > 8192 || H > 8192) throw new Error("Export size must be between 16 and 8192 pixels.");
  onProgress?.(0.1, "Preparing full-resolution image");
  await yieldFrame();
  // Use the full working resolution for exports (up to 2560 px), never the preview proxy.
  const input = prepareInput(doc, assets, Math.max(1600, Math.min(2560, Math.max(W, H) * 1.25)), o.transparent && o.format !== "jpg");
  onProgress?.(0.45, "Rendering composition");
  await yieldFrame();
  const canvas = createCanvas(W, H);
  const ctx = ctx2d(canvas);
  if (o.format === "jpg") {
    // JPG has no alpha: flatten onto white so transparent corners don't turn black.
    const tmp = createCanvas(W, H);
    renderComposition(ctx2d(tmp), W, H, input);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(tmp, 0, 0);
  } else {
    renderComposition(ctx, W, H, input);
  }
  onProgress?.(0.75, "Encoding file");
  await yieldFrame();
  const blob = await canvasToBlob(canvas, MIME[o.format], o.format === "png" ? undefined : o.quality / 100);
  if (o.format === "webp" && blob.type !== "image/webp") throw new Error("This browser cannot encode WebP. Please choose PNG or JPG.");
  onProgress?.(1, "Done");
  return blob;
}

export function exportFileName(base: string, o: ExportOptions, suffix?: string) {
  const clean = (base || "profile-picture")
    .replace(/\.[a-z0-9]+$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `profile-studio-${clean || "photo"}${suffix ? `-${suffix}` : ""}-${o.width}x${o.height}.${o.format}`;
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
