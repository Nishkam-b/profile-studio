"use client";
import { CompositionPreview } from "@/components/shared/CompositionPreview";
import { DEFAULT_ADJUSTMENTS } from "@/lib/editor/defaults";
import { useEditor } from "@/lib/editor/store";
import type { Adjustments, FilterId } from "@/lib/editor/types";
import { PanelSection, Slider } from "../ui";

const ADJ: { key: keyof Adjustments; label: string; min: number; max: number }[] = [
  { key: "brightness", label: "Brightness", min: -100, max: 100 },
  { key: "contrast", label: "Contrast", min: -100, max: 100 },
  { key: "saturation", label: "Saturation", min: -100, max: 100 },
  { key: "exposure", label: "Exposure", min: -100, max: 100 },
  { key: "temperature", label: "Temperature", min: -100, max: 100 },
  { key: "sharpness", label: "Sharpness", min: 0, max: 100 },
  { key: "blur", label: "Blur", min: 0, max: 100 },
  { key: "opacity", label: "Opacity", min: 0, max: 100 },
];

export function AdjustPanel() {
  const adj = useEditor((s) => s.doc.adjustments);
  const update = useEditor((s) => s.update);
  const changed = JSON.stringify(adj) !== JSON.stringify(DEFAULT_ADJUSTMENTS);
  return (
    <PanelSection
      title="Photo adjustments"
      action={
        <button onClick={() => update({ adjustments: DEFAULT_ADJUSTMENTS })} disabled={!changed} className="rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-surface hover:text-brand disabled:opacity-40">
          Reset all
        </button>
      }
    >
      {ADJ.map((a) => (
        <Slider key={a.key} label={a.label} value={adj[a.key]} min={a.min} max={a.max} defaultValue={DEFAULT_ADJUSTMENTS[a.key]} onChange={(v) => update({ adjustments: { [a.key]: v } }, `adj-${a.key}`)} />
      ))}
      <p className="mt-2 text-xs text-muted">Adjustments apply to your photo only and are fully reversible.</p>
    </PanelSection>
  );
}

export const FILTERS: { id: FilterId; label: string }[] = [
  { id: "none", label: "Original" },
  { id: "natural", label: "Natural" },
  { id: "warm", label: "Warm" },
  { id: "cool", label: "Cool" },
  { id: "bw", label: "B&W" },
  { id: "noir", label: "Noir" },
  { id: "vivid", label: "Vivid" },
  { id: "fade", label: "Fade" },
];

export function FiltersPanel() {
  const doc = useEditor((s) => s.doc);
  const assets = useEditor((s) => s.assets);
  const update = useEditor((s) => s.update);
  return (
    <PanelSection title="Filters">
      <ul className="grid grid-cols-4 gap-2 lg:grid-cols-3">
        {FILTERS.map((f) => (
          <li key={f.id}>
            <button
              onClick={() => update({ filter: f.id, filterStrength: doc.filter === "none" || f.id === "none" ? 100 : doc.filterStrength })}
              aria-pressed={doc.filter === f.id}
              className={`w-full rounded-xl p-1.5 transition ${doc.filter === f.id ? "bg-brand-50 ring-2 ring-brand" : "bg-surface hover:bg-brand-50"}`}
            >
              <CompositionPreview doc={{ ...doc, filter: f.id, filterStrength: 100, effects: { ...doc.effects, glow: "none", shadow: "none" } }} assets={assets} size={84} alt={`${f.label} filter preview`} />
              <span className="mt-1 block text-center text-[11px] font-medium text-ink">{f.label}</span>
            </button>
          </li>
        ))}
      </ul>
      {doc.filter !== "none" && (
        <div className="mt-3">
          <Slider label="Strength" value={doc.filterStrength} min={0} max={100} unit="%" defaultValue={100} onChange={(v) => update({ filterStrength: v }, "filter-s")} />
        </div>
      )}
    </PanelSection>
  );
}
