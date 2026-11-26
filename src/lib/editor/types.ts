// Central, serialisable description of a profile picture.
// Everything the canvas shows is derived from this document + the untouched source assets,
// which is what makes editing non-destructive (templates, undo, reset and export all work on it).

export type GradientStop = { color: string; pos: number }; // pos 0..1

export type PatternId =
  | "dots"
  | "grid"
  | "waves"
  | "lines"
  | "geometric"
  | "noise"
  | "abstract"
  | "squiggles"
  | "confetti"
  | "stars";

export type Fill =
  | { type: "none" }
  | { type: "solid"; color: string }
  | { type: "gradient"; kind: "linear" | "radial"; angle: number; stops: GradientStop[] }
  | { type: "pattern"; pattern: PatternId; color: string; background: string; scale: number; opacity: number }
  | { type: "image"; blur: number; zoom: number; x: number; y: number }
  | { type: "photo"; blur: number };

export type ShapeId = "circle" | "square" | "rounded" | "hexagon";

export type Border = {
  style: "none" | "solid" | "gradient" | "double";
  width: number; // in 1000-unit space (relative to the short side of the canvas)
  color: string;
  color2: string;
  angle: number;
  position: "inner" | "outer";
  gap: number; // spacing between shape edge and border, 1000-unit space
};

export type Effects = {
  shadow: "none" | "soft" | "hard";
  shadowColor: string;
  shadowStrength: number; // 0..100
  glow: "none" | "neon" | "outer";
  glowColor: string;
  glowSize: number; // 0..100
  outline: boolean;
  outlineColor: string;
  subjectShadow: number; // 0..100
  subjectOutline: number; // 0..40 (1000-unit space)
  subjectOutlineColor: string;
  popOut: boolean;
};

export type Adjustments = {
  brightness: number; // -100..100
  contrast: number; // -100..100
  saturation: number; // -100..100
  exposure: number; // -100..100
  temperature: number; // -100..100
  sharpness: number; // 0..100
  blur: number; // 0..100
  opacity: number; // 0..100
};

export type FilterId = "none" | "bw" | "warm" | "cool" | "natural" | "vivid" | "fade" | "noir";

export type Doc = {
  aspect: { w: number; h: number };
  shape: ShapeId;
  padding: number; // 0..0.25, margin between canvas edge and shape
  background: Fill;
  outer: Fill;
  subject: { scale: number; x: number; y: number; rotation: number; flip: boolean };
  removeBg: boolean;
  mask: { contrast: number; shift: number; feather: number };
  border: Border;
  effects: Effects;
  adjustments: Adjustments;
  filter: FilterId;
  filterStrength: number; // 0..100
  templateId: string | null;
};

/** Untouched source material for a session. Never mutated – replaced as a whole. */
export type Assets = {
  id: string;
  photo: HTMLCanvasElement; // decoded original at working resolution
  mask: HTMLCanvasElement | null; // subject matte (alpha channel) at photo resolution
  bgImage: HTMLCanvasElement | null; // optional custom background upload
  source?: Blob | null; // the original uploaded file, byte-for-byte
  bgSource?: Blob | null;
  isSample?: boolean;
};

export type StylePreset = Omit<Doc, "templateId"> & { templateId?: string | null };
