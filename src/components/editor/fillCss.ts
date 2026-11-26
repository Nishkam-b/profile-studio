import type { Fill } from "@/lib/editor/types";

/** CSS approximation of a fill for swatches (the canvas renderer is the source of truth). */
export function fillToCss(f: Fill): string {
  switch (f.type) {
    case "solid":
      return f.color;
    case "gradient": {
      const stops = [...f.stops].sort((a, b) => a.pos - b.pos).map((s) => `${s.color} ${Math.round(s.pos * 100)}%`).join(", ");
      return f.kind === "radial" ? `radial-gradient(circle, ${stops})` : `linear-gradient(${f.angle}deg, ${stops})`;
    }
    case "pattern":
      return `radial-gradient(${f.color} 18%, transparent 20%) 0 0 / 10px 10px, ${f.background}`;
    case "photo":
      return "linear-gradient(135deg,#d6d3e0,#a8a3b8)";
    case "image":
      return "#EDE9FE";
    default:
      return "repeating-conic-gradient(#ecebf2 0 25%, #fff 0 50%) 0 0 / 10px 10px";
  }
}
