"use client";
// Editor actions that touch both state and services (background removal, photo loading).
import { getRemovalProvider } from "@/lib/bg/providers";
import { assetsFromBlob, decodeToCanvas, readFileWithProgress, UploadError, validateFile } from "@/lib/editor/assets";
import { cloneDoc, DEFAULT_DOC } from "@/lib/editor/defaults";
import { fitSubjectToPhoto } from "@/lib/editor/render";
import { useEditor } from "@/lib/editor/store";
import type { Doc } from "@/lib/editor/types";

let running: Promise<void> | null = null;

export function runBackgroundRemoval(): Promise<void> {
  if (running) return running;
  const s = useEditor.getState();
  const assets = s.assets;
  if (!assets) return Promise.resolve();
  if (assets.mask) {
    if (!s.doc.removeBg) s.update({ removeBg: true });
    return Promise.resolve();
  }
  const provider = getRemovalProvider();
  s.setRemoval({ status: "loading-model", progress: 0, message: provider.runsOnDevice ? "Loading on-device model…" : "Uploading photo…" });
  running = (async () => {
    try {
      const mask = await provider.removeBackground(assets.photo, (p) => {
        const msg = p.stage === "loading-model" ? "Downloading model (first time only)…" : p.stage === "uploading" ? "Uploading photo…" : "Separating you from the background…";
        useEditor.getState().setRemoval({ status: p.stage === "loading-model" ? "loading-model" : "processing", progress: p.progress, message: msg });
      });
      const now = useEditor.getState();
      if (now.assets?.id !== assets.id) return; // photo was replaced meanwhile
      now.setAssets({ ...now.assets, mask });
      now.setRemoval({ status: "done" });
      if (!now.doc.removeBg) now.update({ removeBg: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      useEditor.getState().setRemoval({
        status: "error",
        message: /fetch|network|load/i.test(message)
          ? "Couldn't download the background-removal model. Check your connection and try again."
          : `Background removal failed: ${message}`,
      });
    } finally {
      running = null;
    }
  })();
  return running;
}

export type LoadProgress = (p: number, label: string) => void;

/** Open a new photo. `keepStyle` keeps the current design (used by "Replace photo"). */
export async function openPhoto(file: Blob & { name?: string }, opts: { keepStyle?: boolean; onProgress?: LoadProgress; initialDoc?: Doc } = {}) {
  if (file instanceof File) validateFile(file);
  opts.onProgress?.(0.05, "Reading file");
  const blob = file instanceof File ? await readFileWithProgress(file, (p) => opts.onProgress?.(0.05 + p * 0.5, "Reading file")) : file;
  opts.onProgress?.(0.6, "Preparing image");
  const assets = await assetsFromBlob(blob);
  opts.onProgress?.(1, "Ready");
  const s = useEditor.getState();
  const raw = opts.keepStyle ? { ...s.doc, subject: DEFAULT_DOC.subject } : (opts.initialDoc ?? cloneDoc(DEFAULT_DOC));
  const doc = fitSubjectToPhoto(raw, assets.photo.width, assets.photo.height);
  if (s.assets?.bgImage && opts.keepStyle) assets.bgImage = s.assets.bgImage;
  s.loadProject(doc, assets, file.name || "photo");
  if (doc.removeBg) void runBackgroundRemoval();
}

export async function setBackgroundImage(file: File) {
  validateFile(file);
  const canvas = await decodeToCanvas(file, 2048);
  const s = useEditor.getState();
  if (!s.assets) throw new UploadError("Add a photo first.");
  s.setAssets({ ...s.assets, bgImage: canvas, bgSource: file });
  s.update({ background: { type: "image", blur: 0, zoom: 1, x: 0, y: 0 } }, "bg-image");
}
