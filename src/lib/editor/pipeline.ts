// Turns (doc + untouched assets) into renderer input, with memoisation so slider
// drags only recompute what changed. Preview uses a reduced resolution; export uses full.
import { applyAdjustments, blurCanvas, composeCutout, scaleToMax } from "./imageOps";
import type { RenderInput } from "./render";
import type { Assets, Doc } from "./types";

type Level = { photo: HTMLCanvasElement; mask: HTMLCanvasElement | null; bgImage: HTMLCanvasElement | null };

const levelCache = new WeakMap<Assets, Map<number, Level>>();
const derivedCache = new WeakMap<Level, Map<string, HTMLCanvasElement>>();

function getLevel(assets: Assets, maxSide: number): Level {
  let m = levelCache.get(assets);
  if (!m) {
    m = new Map();
    levelCache.set(assets, m);
  }
  const hit = m.get(maxSide);
  if (hit) return hit;
  const photo = scaleToMax(assets.photo, maxSide);
  const level: Level = {
    photo,
    mask: assets.mask ? scaleToMax(assets.mask, maxSide) : null,
    bgImage: assets.bgImage ? scaleToMax(assets.bgImage, maxSide) : null,
  };
  m.set(maxSide, level);
  return level;
}

function memo(level: Level, key: string, make: () => HTMLCanvasElement) {
  let m = derivedCache.get(level);
  if (!m) {
    m = new Map();
    derivedCache.set(level, m);
  }
  const prefix = key.split("|")[0];
  const hit = m.get(key);
  if (hit) return hit;
  // keep only the latest variant per kind, so memory stays bounded during slider drags
  for (const k of m.keys()) if (k.split("|")[0] === prefix) m.delete(k);
  const v = make();
  m.set(key, v);
  return v;
}

export function prepareInput(doc: Doc, assets: Assets | null, maxSide: number, transparentBackground = false): RenderInput {
  if (!assets) return { doc, subject: null, subjectHasAlpha: false, photoBg: null, bgImage: null, transparentBackground };
  const level = getLevel(assets, maxSide);
  const useCutout = doc.removeBg && !!level.mask;

  const maskKey = `cut|${doc.mask.contrast}|${doc.mask.shift}|${doc.mask.feather}`;
  const base = useCutout ? memo(level, maskKey, () => composeCutout(level.photo, level.mask!, doc.mask)) : level.photo;

  const adjKey = `adj|${useCutout ? maskKey : "photo"}|${JSON.stringify(doc.adjustments)}|${doc.filter}|${doc.filterStrength}`;
  const subject = memo(level, adjKey, () => applyAdjustments(base, doc.adjustments, doc.filter, doc.filterStrength));

  let photoBg: HTMLCanvasElement | null = null;
  if (doc.background.type === "photo" || doc.outer.type === "photo") {
    const blur = doc.background.type === "photo" ? doc.background.blur : doc.outer.type === "photo" ? doc.outer.blur : 0;
    photoBg = memo(level, `pbg|${blur}`, () => blurCanvas(scaleToMax(level.photo, 900), (blur / 100) * 40));
  }
  let bgImage: HTMLCanvasElement | null = null;
  if (level.bgImage && (doc.background.type === "image" || doc.outer.type === "image")) {
    const blur = doc.background.type === "image" ? doc.background.blur : doc.outer.type === "image" ? doc.outer.blur : 0;
    bgImage = blur > 0 ? memo(level, `bgi|${blur}`, () => blurCanvas(level.bgImage!, (blur / 100) * 40 * (level.bgImage!.width / 1000))) : level.bgImage;
  }
  return { doc, subject, subjectHasAlpha: useCutout, photoBg, bgImage, transparentBackground };
}
