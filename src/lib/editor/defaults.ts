import type { Adjustments, Border, Doc, Effects } from "./types";

export const DEFAULT_ADJUSTMENTS: Adjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  exposure: 0,
  temperature: 0,
  sharpness: 0,
  blur: 0,
  opacity: 100,
};

export const DEFAULT_BORDER: Border = {
  style: "none",
  width: 28,
  color: "#FFFFFF",
  color2: "#8B5CF6",
  angle: 135,
  position: "inner",
  gap: 0,
};

export const DEFAULT_EFFECTS: Effects = {
  shadow: "none",
  shadowColor: "#1E1336",
  shadowStrength: 50,
  glow: "none",
  glowColor: "#A855F7",
  glowSize: 40,
  outline: false,
  outlineColor: "#171525",
  subjectShadow: 0,
  subjectOutline: 0,
  subjectOutlineColor: "#FFFFFF",
  popOut: false,
};

export const DEFAULT_DOC: Doc = {
  aspect: { w: 1, h: 1 },
  shape: "circle",
  padding: 0.03,
  background: {
    type: "gradient",
    kind: "linear",
    angle: 135,
    stops: [
      { color: "#A78BFA", pos: 0 },
      { color: "#6D28D9", pos: 1 },
    ],
  },
  outer: { type: "none" },
  subject: { scale: 1, x: 0, y: 0.12, rotation: 0, flip: false },
  removeBg: false,
  mask: { contrast: 0, shift: 0, feather: 0 },
  border: DEFAULT_BORDER,
  effects: DEFAULT_EFFECTS,
  adjustments: DEFAULT_ADJUSTMENTS,
  filter: "none",
  filterStrength: 100,
  templateId: null,
};

export function cloneDoc(doc: Doc): Doc {
  return JSON.parse(JSON.stringify(doc));
}

/** Fill in any keys missing from older saved documents. */
export function normalizeDoc(input: Partial<Doc> | null | undefined): Doc {
  const d = input ?? {};
  return {
    ...DEFAULT_DOC,
    ...d,
    aspect: { ...DEFAULT_DOC.aspect, ...(d.aspect ?? {}) },
    subject: { ...DEFAULT_DOC.subject, ...(d.subject ?? {}) },
    mask: { ...DEFAULT_DOC.mask, ...(d.mask ?? {}) },
    border: { ...DEFAULT_BORDER, ...(d.border ?? {}) },
    effects: { ...DEFAULT_EFFECTS, ...(d.effects ?? {}) },
    adjustments: { ...DEFAULT_ADJUSTMENTS, ...(d.adjustments ?? {}) },
    background: d.background ?? DEFAULT_DOC.background,
    outer: d.outer ?? DEFAULT_DOC.outer,
  };
}
