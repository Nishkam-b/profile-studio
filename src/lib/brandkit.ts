// Brand Kit: saved colours, favourite backgrounds/borders and style combinations.
// Stored only in this browser (localStorage). No account needed.
"use client";
import { useSyncExternalStore } from "react";
import type { Border, Doc, Fill } from "./editor/types";

export type SavedStyle = { id: string; name: string; createdAt: number; doc: Doc };
export type BrandKit = { colors: string[]; backgrounds: Fill[]; borders: Border[]; styles: SavedStyle[] };

const KEY = "ps:brandkit:v1";
const EMPTY: BrandKit = { colors: [], backgrounds: [], borders: [], styles: [] };
const listeners = new Set<() => void>();
let cache: BrandKit | null = null;

function read(): BrandKit {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: BrandKit) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // quota / private mode – keep in memory for this session
  }
  listeners.forEach((l) => l());
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export const brandKit = {
  get: read,
  addColor(c: string) {
    const k = read();
    const color = c.toUpperCase();
    if (!k.colors.includes(color)) write({ ...k, colors: [color, ...k.colors].slice(0, 24) });
  },
  removeColor(c: string) {
    const k = read();
    write({ ...k, colors: k.colors.filter((x) => x !== c) });
  },
  addBackground(f: Fill) {
    const k = read();
    if (f.type === "none" || f.type === "image" || k.backgrounds.some((b) => same(b, f))) return false;
    write({ ...k, backgrounds: [f, ...k.backgrounds].slice(0, 24) });
    return true;
  },
  removeBackground(i: number) {
    const k = read();
    write({ ...k, backgrounds: k.backgrounds.filter((_, j) => j !== i) });
  },
  addBorder(b: Border) {
    const k = read();
    if (b.style === "none" || k.borders.some((x) => same(x, b))) return false;
    write({ ...k, borders: [b, ...k.borders].slice(0, 24) });
    return true;
  },
  removeBorder(i: number) {
    const k = read();
    write({ ...k, borders: k.borders.filter((_, j) => j !== i) });
  },
  addStyle(name: string, doc: Doc) {
    const k = read();
    const style: SavedStyle = { id: Math.random().toString(36).slice(2, 10), name: name.trim() || `Style ${k.styles.length + 1}`, createdAt: Date.now(), doc };
    write({ ...k, styles: [style, ...k.styles].slice(0, 40) });
    return style;
  },
  removeStyle(id: string) {
    const k = read();
    write({ ...k, styles: k.styles.filter((s) => s.id !== id) });
  },
  clear() {
    write(EMPTY);
  },
  subscribe(l: () => void) {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) {
        cache = null;
        l();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  },
};

export function useBrandKit(): BrandKit {
  return useSyncExternalStore(brandKit.subscribe, read, () => EMPTY);
}
