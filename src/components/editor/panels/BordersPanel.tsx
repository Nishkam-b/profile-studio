"use client";
import { useState } from "react";
import { Heart } from "lucide-react";
import { brandKit } from "@/lib/brandkit";
import { useEditor } from "@/lib/editor/store";
import type { Border, Doc, Effects } from "@/lib/editor/types";
import { ColorField, PanelSection, Segmented, Slider, Toggle } from "../ui";

/** Outer borders, shadows and glows need room around the shape: grow padding when needed. */
export function requiredPadding(d: Doc) {
  let units = 0;
  if (d.border.style !== "none" && d.border.position === "outer") units += d.border.gap + d.border.width;
  if (d.effects.glow !== "none") units += 20 + d.effects.glowSize * 0.6;
  if (d.effects.shadow === "soft") units = Math.max(units, 40 + d.effects.shadowStrength * 0.5);
  if (d.effects.shadow === "hard") units = Math.max(units, 12 + d.effects.shadowStrength * 0.25);
  return Math.min(0.3, units / 1000);
}

export function BordersPanel() {
  const doc = useEditor((s) => s.doc);
  const updateRaw = useEditor((s) => s.update);
  const [saved, setSaved] = useState(false);
  const b = doc.border;
  const fx = doc.effects;

  const setBorder = (patch: Partial<Border>, key?: string) =>
    updateRaw((d) => {
      const next = { ...d, border: { ...d.border, ...patch } };
      return { ...next, padding: Math.max(next.padding, requiredPadding(next)) };
    }, key);
  const setFx = (patch: Partial<Effects>, key?: string) =>
    updateRaw((d) => {
      const next = { ...d, effects: { ...d.effects, ...patch } };
      return { ...next, padding: Math.max(next.padding, requiredPadding(next)) };
    }, key);

  return (
    <div>
      <PanelSection
        title="Border"
        action={
          <button
            onClick={() => {
              setSaved(brandKit.addBorder(b));
              setTimeout(() => setSaved(false), 1500);
            }}
            disabled={b.style === "none"}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-surface hover:text-brand disabled:opacity-40"
          >
            <Heart className={`size-3.5 ${saved ? "fill-brand text-brand" : ""}`} /> {saved ? "Saved" : "Favourite"}
          </button>
        }
      >
        <Segmented
          label="Border style"
          value={b.style}
          onChange={(v) => setBorder({ style: v })}
          options={[
            { value: "none", label: "None" },
            { value: "solid", label: "Solid" },
            { value: "gradient", label: "Gradient" },
            { value: "double", label: "Double" },
          ]}
        />
        {b.style !== "none" && (
          <div className="mt-4 space-y-3">
            <div className={`grid gap-3 ${b.style === "solid" ? "grid-cols-1" : "grid-cols-2"}`}>
              <ColorField label={b.style === "solid" ? "Colour" : "Colour 1"} value={b.color} onChange={(c) => setBorder({ color: c }, "b-c")} />
              {b.style !== "solid" && <ColorField label="Colour 2" value={b.color2} onChange={(c) => setBorder({ color2: c }, "b-c2")} />}
            </div>
            <Segmented
              label="Border position"
              value={b.position}
              onChange={(v) => setBorder({ position: v })}
              options={[
                { value: "inner", label: "Inner" },
                { value: "outer", label: "Outer" },
              ]}
            />
            <div>
              <Slider label="Thickness" value={b.width} min={2} max={90} defaultValue={28} onChange={(v) => setBorder({ width: v }, "b-w")} />
              <Slider label="Spacing" value={b.gap} min={0} max={80} defaultValue={0} onChange={(v) => setBorder({ gap: v }, "b-g")} />
              {b.style !== "solid" && <Slider label="Gradient angle" value={b.angle} min={0} max={359} unit="°" onChange={(v) => setBorder({ angle: v }, "b-a")} />}
            </div>
          </div>
        )}
      </PanelSection>

      <PanelSection title="Shadow">
        <Segmented
          label="Shadow"
          value={fx.shadow}
          onChange={(v) => setFx({ shadow: v })}
          options={[
            { value: "none", label: "None" },
            { value: "soft", label: "Soft" },
            { value: "hard", label: "Hard" },
          ]}
        />
        {fx.shadow !== "none" && (
          <div className="mt-3 space-y-2">
            <ColorField label="Shadow colour" value={fx.shadowColor} onChange={(c) => setFx({ shadowColor: c }, "fx-sc")} />
            <Slider label="Strength" value={fx.shadowStrength} min={0} max={100} defaultValue={50} onChange={(v) => setFx({ shadowStrength: v }, "fx-ss")} />
          </div>
        )}
      </PanelSection>

      <PanelSection title="Glow">
        <Segmented
          label="Glow"
          value={fx.glow}
          onChange={(v) => setFx({ glow: v })}
          options={[
            { value: "none", label: "None" },
            { value: "neon", label: "Neon" },
            { value: "outer", label: "Outer glow" },
          ]}
        />
        {fx.glow !== "none" && (
          <div className="mt-3 space-y-2">
            <ColorField label="Glow colour" value={fx.glowColor} onChange={(c) => setFx({ glowColor: c }, "fx-gc")} />
            <Slider label="Size" value={fx.glowSize} min={0} max={100} defaultValue={40} onChange={(v) => setFx({ glowSize: v }, "fx-gs")} />
          </div>
        )}
      </PanelSection>

      <PanelSection title="Outline">
        <Toggle checked={fx.outline} onChange={(v) => setFx({ outline: v })} label="Subtle outline" description="A fine edge that helps light images stand out" />
        {fx.outline && (
          <div className="mt-2">
            <ColorField label="Outline colour" value={fx.outlineColor} onChange={(c) => setFx({ outlineColor: c }, "fx-oc")} />
          </div>
        )}
      </PanelSection>
    </div>
  );
}
