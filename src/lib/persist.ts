// Temporary, on-device project persistence (IndexedDB). Nothing is uploaded.
// Projects expire automatically after 24 hours and can be cleared at any time.
"use client";
import { del, get, set } from "idb-keyval";
import { canvasToBlob, decodeToCanvas, maskFromImageAlpha, newAssetsId } from "./editor/assets";
import { normalizeDoc } from "./editor/defaults";
import type { Assets, Doc } from "./editor/types";

const PROJECT_KEY = "ps:project";
const PENDING_KEY = "ps:pending";
export const PROJECT_TTL_MS = 24 * 60 * 60 * 1000;

type StoredProject = {
  savedAt: number;
  doc: Doc;
  fileName: string;
  photo: Blob;
  mask: Blob | null;
  bg: Blob | null;
  isSample?: boolean;
};

export async function saveProject(doc: Doc, assets: Assets, fileName: string) {
  try {
    const photo = assets.source ?? (await canvasToBlob(assets.photo, "image/png"));
    const mask = assets.mask ? await canvasToBlob(assets.mask, "image/png") : null;
    const bg = assets.bgSource ?? (assets.bgImage ? await canvasToBlob(assets.bgImage, "image/jpeg", 0.92) : null);
    const p: StoredProject = { savedAt: Date.now(), doc, fileName, photo, mask, bg, isSample: assets.isSample };
    await set(PROJECT_KEY, p);
  } catch {
    // Storage can be unavailable (private mode, quota). Editing still works without it.
  }
}

export async function loadProject(): Promise<{ doc: Doc; assets: Assets; fileName: string } | null> {
  try {
    const p = (await get(PROJECT_KEY)) as StoredProject | undefined;
    if (!p) return null;
    if (Date.now() - p.savedAt > PROJECT_TTL_MS) {
      await del(PROJECT_KEY);
      return null;
    }
    const photo = await decodeToCanvas(p.photo);
    const mask = p.mask ? maskFromImageAlpha(await decodeToCanvas(p.mask), photo.width, photo.height) : null;
    const bgImage = p.bg ? await decodeToCanvas(p.bg, 2048) : null;
    return {
      doc: normalizeDoc(p.doc),
      fileName: p.fileName,
      assets: { id: newAssetsId(), photo, mask, bgImage, source: p.photo, bgSource: p.bg, isSample: p.isSample },
    };
  } catch {
    return null;
  }
}

export async function clearProject() {
  try {
    await del(PROJECT_KEY);
    await del(PENDING_KEY);
  } catch {}
}

/** Hand-off from the homepage / landing pages to the editor. */
export type PendingUpload = { file: Blob; name: string; at: number };

export async function stashPendingUpload(file: File) {
  await set(PENDING_KEY, { file, name: file.name, at: Date.now() } satisfies PendingUpload);
}

export async function takePendingUpload(): Promise<PendingUpload | null> {
  try {
    const p = (await get(PENDING_KEY)) as PendingUpload | undefined;
    await del(PENDING_KEY);
    if (!p || Date.now() - p.at > 10 * 60 * 1000) return null;
    return p;
  } catch {
    return null;
  }
}
