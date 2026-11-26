// Central editor state: the document, untouched assets, and undo/redo history.
"use client";
import { create } from "zustand";
import { cloneDoc, DEFAULT_DOC, normalizeDoc } from "./defaults";
import { fitSubjectToPhoto } from "./render";
import { docFromTemplate, type Template } from "./templates";
import type { Assets, Doc } from "./types";

export type ToolId = "background" | "templates" | "borders" | "shapes" | "adjust" | "filters" | "brand" | "preview";

export type RemovalState =
  | { status: "idle" }
  | { status: "loading-model" | "processing"; progress: number; message: string }
  | { status: "done" }
  | { status: "error"; message: string };

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? (T[K] extends unknown[] ? T[K] : DeepPartial<T[K]>) : T[K] };

const HISTORY_LIMIT = 80;

type EditorState = {
  doc: Doc;
  past: Doc[];
  future: Doc[];
  lastKey: string | null;
  lastTime: number;
  assets: Assets | null;
  fileName: string;
  tool: ToolId;
  removal: RemovalState;
  /** Merge a patch into the document. Consecutive updates with the same `key` coalesce into one undo step. */
  update: (patch: DeepPartial<Doc> | ((d: Doc) => Doc), key?: string) => void;
  setDoc: (doc: Doc, key?: string) => void;
  applyTemplate: (t: Template) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
  setAssets: (a: Assets | null, fileName?: string) => void;
  setTool: (t: ToolId) => void;
  setRemoval: (r: RemovalState) => void;
  loadProject: (doc: Doc, assets: Assets, fileName: string) => void;
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function merge<T>(base: T, patch: unknown): T {
  if (!isPlainObject(patch) || !isPlainObject(base)) return patch as T;
  // Discriminated fills ("type") are replaced wholesale, never merged.
  if ("type" in patch) return patch as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(patch)) out[k] = isPlainObject(v) && !("type" in v) ? merge(out[k], v) : v;
  return out as T;
}

export const useEditor = create<EditorState>((set, get) => ({
  doc: cloneDoc(DEFAULT_DOC),
  past: [],
  future: [],
  lastKey: null,
  lastTime: 0,
  assets: null,
  fileName: "photo",
  tool: "background",
  removal: { status: "idle" },

  update: (patch, key) => {
    const s = get();
    const next = typeof patch === "function" ? patch(s.doc) : merge(s.doc, patch);
    get().setDoc(next, key);
  },

  setDoc: (next, key) => {
    const s = get();
    const now = Date.now();
    const coalesce = key != null && key === s.lastKey && now - s.lastTime < 800;
    set({
      doc: next,
      past: coalesce ? s.past : [...s.past.slice(-HISTORY_LIMIT + 1), s.doc],
      future: [],
      lastKey: key ?? null,
      lastTime: now,
    });
  },

  applyTemplate: (t) => {
    const a = get().assets;
    const d = docFromTemplate(t, get().doc);
    get().setDoc(a ? fitSubjectToPhoto(d, a.photo.width, a.photo.height) : d, `template`);
    set({ lastKey: null });
  },

  undo: () => {
    const s = get();
    if (!s.past.length) return;
    const prev = s.past[s.past.length - 1];
    set({ doc: prev, past: s.past.slice(0, -1), future: [s.doc, ...s.future], lastKey: null });
  },

  redo: () => {
    const s = get();
    if (!s.future.length) return;
    const [next, ...rest] = s.future;
    set({ doc: next, past: [...s.past, s.doc], future: rest, lastKey: null });
  },

  reset: () => {
    const s = get();
    // Restores the original upload: all style + adjustments cleared, custom background removed.
    set({
      doc: cloneDoc(DEFAULT_DOC),
      past: [...s.past, s.doc],
      future: [],
      lastKey: null,
      assets: s.assets ? { ...s.assets, bgImage: null } : null,
    });
  },

  setAssets: (a, fileName) => set({ assets: a, ...(fileName ? { fileName } : {}) }),
  setTool: (t) => set({ tool: t }),
  setRemoval: (r) => set({ removal: r }),
  loadProject: (doc, assets, fileName) =>
    set({ doc: normalizeDoc(doc), assets, fileName, past: [], future: [], lastKey: null, removal: { status: assets.mask ? "done" : "idle" } }),
}));
