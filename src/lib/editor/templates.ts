// The template library: 40 editable style configurations (never flattened images).
// Applying a template only changes style settings in the document – the photo is untouched,
// and every value stays editable afterwards.
import { DEFAULT_BORDER, DEFAULT_EFFECTS, normalizeDoc } from "./defaults";
import type { Border, Doc, Effects, Fill, PatternId } from "./types";

export type TemplateCategory = "Professional" | "Creator" | "Aesthetic" | "Gaming" | "Minimal" | "Fun";
export const TEMPLATE_CATEGORIES: TemplateCategory[] = ["Professional", "Creator", "Aesthetic", "Gaming", "Minimal", "Fun"];

export type TemplateStyle = Partial<Omit<Doc, "border" | "effects">> & { border?: Partial<Border>; effects?: Partial<Effects> };

export type Template = {
  id: string;
  name: string;
  category: TemplateCategory;
  tags: string[];
  style: TemplateStyle;
};

const lin = (a: string, b: string, angle = 135, c?: string): Fill => ({
  type: "gradient",
  kind: "linear",
  angle,
  stops: c ? [{ color: a, pos: 0 }, { color: b, pos: 0.5 }, { color: c, pos: 1 }] : [{ color: a, pos: 0 }, { color: b, pos: 1 }],
});
const rad = (a: string, b: string, c?: string): Fill => ({
  type: "gradient",
  kind: "radial",
  angle: 0,
  stops: c ? [{ color: a, pos: 0 }, { color: b, pos: 0.55 }, { color: c, pos: 1 }] : [{ color: a, pos: 0 }, { color: b, pos: 1 }],
});
const solid = (color: string): Fill => ({ type: "solid", color });
const pat = (pattern: PatternId, color: string, background: string, scale = 1, opacity = 0.3): Fill => ({ type: "pattern", pattern, color, background, scale, opacity });

const head = { scale: 1, x: 0, y: 0.12, rotation: 0, flip: false };
const pop = { scale: 1.2, x: 0, y: 0.08, rotation: 0, flip: false };

export const TEMPLATES: Template[] = [
  // ── Professional (10)
  { id: "pro-studio-grey", name: "Studio Grey", category: "Professional", tags: ["linkedin", "corporate", "neutral"], style: { background: rad("#F4F4F6", "#B8BCC6"), subject: head, filter: "natural", filterStrength: 60 } },
  { id: "pro-navy", name: "Executive Navy", category: "Professional", tags: ["linkedin", "dark", "blue"], style: { background: rad("#2B4C9B", "#0F1B3D"), subject: head } },
  { id: "pro-soft-blue", name: "Soft Blue", category: "Professional", tags: ["linkedin", "light", "blue"], style: { background: rad("#EAF2FF", "#9DBBEA"), subject: head } },
  { id: "pro-warm-beige", name: "Warm Beige", category: "Professional", tags: ["warm", "neutral"], style: { background: rad("#F7EFE6", "#CDB59B"), subject: head, filter: "warm", filterStrength: 35 } },
  { id: "pro-clean-ring", name: "Clean Ring", category: "Professional", tags: ["white", "border"], style: { background: solid("#F3F4F6"), subject: head, border: { style: "solid", width: 16, color: "#FFFFFF", position: "inner", gap: 0 }, effects: { outline: true, outlineColor: "#94A3B8" } } },
  { id: "pro-charcoal", name: "Charcoal", category: "Professional", tags: ["dark", "corporate"], style: { background: rad("#4B5563", "#111827"), subject: head, filter: "natural", filterStrength: 70 } },
  { id: "pro-slate", name: "Slate", category: "Professional", tags: ["grey", "gradient"], style: { background: lin("#E2E8F0", "#64748B", 165), subject: head } },
  { id: "pro-teal", name: "Deep Teal", category: "Professional", tags: ["green", "corporate"], style: { background: rad("#2A8C82", "#0B3B37"), subject: head } },
  { id: "pro-burgundy", name: "Burgundy", category: "Professional", tags: ["red", "dark"], style: { background: rad("#9F2747", "#3F0717"), subject: head } },
  { id: "pro-square-studio", name: "Square Studio", category: "Professional", tags: ["square", "resume", "neutral"], style: { shape: "rounded", padding: 0.02, background: rad("#FAFAFA", "#C9CDD5"), subject: head } },

  // ── Creator (8)
  { id: "creator-violet", name: "Violet", category: "Creator", tags: ["purple", "gradient", "instagram"], style: { background: lin("#C4B5FD", "#7C3AED", 140, "#5B21B6"), subject: head } },
  { id: "creator-sunset", name: "Sunset", category: "Creator", tags: ["orange", "pink", "gradient"], style: { background: lin("#FDBA74", "#F472B6", 150, "#A855F7"), subject: head } },
  { id: "creator-electric", name: "Electric", category: "Creator", tags: ["blue", "purple"], style: { background: lin("#38BDF8", "#6366F1", 135, "#A855F7"), subject: head } },
  { id: "creator-popout", name: "Pop Out", category: "Creator", tags: ["3d", "pop out", "purple"], style: { padding: 0.16, background: lin("#A78BFA", "#6D28D9", 135), subject: pop, effects: { popOut: true, subjectShadow: 30 } } },
  { id: "creator-mint", name: "Mint Pop", category: "Creator", tags: ["green", "fresh"], style: { background: lin("#A7F3D0", "#34D399", 160), subject: head, effects: { subjectShadow: 25 } } },
  { id: "creator-ring", name: "Gradient Ring", category: "Creator", tags: ["ring", "story", "instagram"], style: { padding: 0.07, background: solid("#F5F3FF"), subject: head, border: { style: "gradient", width: 24, color: "#F59E0B", color2: "#DB2777", angle: 45, position: "outer", gap: 14 } } },
  { id: "creator-coral", name: "Coral", category: "Creator", tags: ["coral", "warm"], style: { background: rad("#FFD3C2", "#FB7185"), subject: head, effects: { subjectShadow: 20 } } },
  { id: "creator-ocean-pop", name: "Ocean Pop", category: "Creator", tags: ["pop out", "blue"], style: { padding: 0.16, background: lin("#67E8F9", "#2563EB", 160), subject: pop, effects: { popOut: true, subjectShadow: 35 } } },

  // ── Aesthetic (6)
  { id: "aes-peach", name: "Peach", category: "Aesthetic", tags: ["soft", "warm", "pastel"], style: { background: rad("#FFE8D9", "#F6B28E"), subject: head, filter: "fade", filterStrength: 30 } },
  { id: "aes-lavender", name: "Lavender Haze", category: "Aesthetic", tags: ["pastel", "purple"], style: { background: lin("#F5E8FF", "#C7B8F5", 160), subject: head, filter: "fade", filterStrength: 35 } },
  { id: "aes-sage", name: "Sage", category: "Aesthetic", tags: ["green", "earthy"], style: { background: rad("#E3EBDD", "#A3B597"), subject: head, filter: "warm", filterStrength: 30 } },
  { id: "aes-blush-dots", name: "Blush Dots", category: "Aesthetic", tags: ["pink", "pattern"], style: { background: pat("dots", "#FFFFFF", "#F9C6D3", 0.8, 0.55), subject: head } },
  { id: "aes-cream-grain", name: "Cream Grain", category: "Aesthetic", tags: ["film", "texture"], style: { background: pat("noise", "#7C5E3C", "#EFE4D2", 1, 0.25), subject: head, filter: "fade", filterStrength: 45 } },
  { id: "aes-dusk", name: "Dusk", category: "Aesthetic", tags: ["gradient", "pastel"], style: { background: lin("#FBC2EB", "#C9B6F2", 180, "#A6C1EE"), subject: head } },

  // ── Gaming (5)
  { id: "game-neon-purple", name: "Neon Purple", category: "Gaming", tags: ["neon", "discord", "dark"], style: { padding: 0.07, background: rad("#3B0F7A", "#0B0420"), subject: head, effects: { glow: "neon", glowColor: "#A855F7", glowSize: 45 } } },
  { id: "game-cyber-cyan", name: "Cyber Cyan", category: "Gaming", tags: ["neon", "grid", "blue"], style: { padding: 0.07, background: pat("grid", "#22D3EE", "#04111F", 0.8, 0.25), subject: head, effects: { glow: "neon", glowColor: "#22D3EE", glowSize: 40 } } },
  { id: "game-red-alert", name: "Red Alert", category: "Gaming", tags: ["hexagon", "red"], style: { shape: "hexagon", padding: 0.07, background: rad("#7F1D1D", "#1A0505"), subject: head, effects: { glow: "neon", glowColor: "#F43F5E", glowSize: 40 } } },
  { id: "game-toxic", name: "Toxic", category: "Gaming", tags: ["hexagon", "green"], style: { shape: "hexagon", padding: 0.07, background: pat("geometric", "#4ADE80", "#04170C", 1, 0.18), subject: head, effects: { glow: "neon", glowColor: "#4ADE80", glowSize: 35 } } },
  { id: "game-synthwave", name: "Synthwave", category: "Gaming", tags: ["retro", "pink"], style: { padding: 0.07, background: lin("#1E1B4B", "#6D28D9", 180, "#DB2777"), subject: head, effects: { glow: "neon", glowColor: "#F472B6", glowSize: 45, subjectShadow: 40 } } },

  // ── Minimal (6)
  { id: "min-mono", name: "Mono", category: "Minimal", tags: ["black and white", "grey"], style: { background: rad("#F2F2F2", "#CFCFCF"), subject: head, filter: "bw", filterStrength: 100 } },
  { id: "min-noir", name: "Noir", category: "Minimal", tags: ["black", "dramatic"], style: { background: rad("#3A3A3A", "#0A0A0A"), subject: head, filter: "noir", filterStrength: 100 } },
  { id: "min-white", name: "Pure White", category: "Minimal", tags: ["white", "clean"], style: { background: solid("#FFFFFF"), subject: head, effects: { outline: true, outlineColor: "#171525" } } },
  { id: "min-soft-square", name: "Soft Square", category: "Minimal", tags: ["rounded", "grey"], style: { shape: "rounded", padding: 0.04, background: solid("#ECEBF1"), subject: head } },
  { id: "min-thin-line", name: "Thin Line", category: "Minimal", tags: ["border", "outline"], style: { padding: 0.06, background: solid("#F7F6F3"), subject: head, border: { style: "solid", width: 5, color: "#171525", position: "outer", gap: 12 } } },
  { id: "min-double", name: "Double Ring", category: "Minimal", tags: ["border", "bw"], style: { padding: 0.06, background: solid("#E7E5E4"), subject: head, filter: "bw", filterStrength: 100, border: { style: "double", width: 20, color: "#171525", color2: "#171525", position: "outer", gap: 8 } } },

  // ── Fun (5)
  { id: "fun-sunny", name: "Sunny Doodles", category: "Fun", tags: ["yellow", "doodle"], style: { background: pat("squiggles", "#FFFFFF", "#FACC15", 0.9, 0.8), subject: head, effects: { subjectOutline: 10, subjectOutlineColor: "#FFFFFF" } } },
  { id: "fun-confetti", name: "Confetti", category: "Fun", tags: ["party", "pink"], style: { background: pat("confetti", "#FFFFFF", "#F472B6", 1, 0.85), subject: head } },
  { id: "fun-starry", name: "Starry Sky", category: "Fun", tags: ["stars", "blue"], style: { background: pat("stars", "#FFFFFF", "#38BDF8", 1, 0.9), subject: head } },
  { id: "fun-sticker", name: "Sticker", category: "Fun", tags: ["sticker", "orange", "pop out"], style: { padding: 0.16, background: pat("dots", "#FFFFFF", "#FB923C", 1, 0.45), subject: pop, effects: { popOut: true, subjectOutline: 14, subjectOutlineColor: "#FFFFFF", subjectShadow: 30 } } },
  { id: "fun-lime-waves", name: "Lime Waves", category: "Fun", tags: ["green", "waves"], style: { background: pat("waves", "#FFFFFF", "#84CC16", 0.9, 0.5), subject: head, filter: "vivid", filterStrength: 40 } },
];

export function getTemplate(id: string | null | undefined) {
  return TEMPLATES.find((t) => t.id === id) ?? null;
}

/**
 * Build a new document from a template while keeping the user's own work:
 * photo adjustments, cut-out refinement and canvas aspect ratio are preserved.
 */
export function docFromTemplate(t: Template, current: Doc): Doc {
  const s = t.style;
  return normalizeDoc({
    aspect: current.aspect,
    adjustments: current.adjustments,
    mask: current.mask,
    shape: s.shape ?? "circle",
    padding: s.padding ?? 0.03,
    background: s.background,
    outer: s.outer ?? { type: "none" },
    subject: s.subject ?? head,
    removeBg: true,
    border: { ...DEFAULT_BORDER, ...(s.border ?? {}) },
    effects: { ...DEFAULT_EFFECTS, ...(s.effects ?? {}) },
    filter: s.filter ?? "none",
    filterStrength: s.filterStrength ?? 100,
    templateId: t.id,
  });
}
