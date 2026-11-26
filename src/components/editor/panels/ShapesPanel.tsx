"use client";
import { useState } from "react";
import { Crosshair, FlipHorizontal2 } from "lucide-react";
import { useEditor } from "@/lib/editor/store";
import type { ShapeId } from "@/lib/editor/types";
import { ColorField, PanelSection, Segmented, Slider, Toggle } from "../ui";

const SHAPES: { id: ShapeId; label: string; icon: React.ReactNode }[] = [
  { id: "circle", label: "Circle", icon: <circle cx="12" cy="12" r="9" /> },
  { id: "square", label: "Square", icon: <rect x="3" y="3" width="18" height="18" /> },
  { id: "rounded", label: "Rounded", icon: <rect x="3" y="3" width="18" height="18" rx="5" /> },
  { id: "hexagon", label: "Hexagon", icon: <path d="M12 2.5 20.2 7.2v9.6L12 21.5l-8.2-4.7V7.2Z" /> },
];

const RATIOS = [
  { id: "1:1", w: 1, h: 1 },
  { id: "4:5", w: 4, h: 5 },
  { id: "16:9", w: 16, h: 9 },
];

export function SubjectPositionControls() {
  const subject = useEditor((s) => s.doc.subject);
  const update = useEditor((s) => s.update);
  return (
    <div>
      <Slider label="Zoom" value={subject.scale} min={0.3} max={3} step={0.01} defaultValue={1} onChange={(v) => update({ subject: { scale: v } }, "subject-scale")} format={(v) => `${Math.round(v * 100)}%`} />
      <Slider label="Horizontal" value={subject.x} min={-1} max={1} step={0.01} defaultValue={0} onChange={(v) => update({ subject: { x: v } }, "subject-x")} />
      <Slider label="Vertical" value={subject.y} min={-1} max={1} step={0.01} defaultValue={0} onChange={(v) => update({ subject: { y: v } }, "subject-y")} />
    </div>
  );
}

export function ShapesPanel() {
  const doc = useEditor((s) => s.doc);
  const hasMask = useEditor((s) => !!s.assets?.mask);
  const update = useEditor((s) => s.update);
  const isPreset = RATIOS.some((r) => r.w === doc.aspect.w && r.h === doc.aspect.h);
  const [custom, setCustom] = useState(!isPreset);
  const [cw, setCw] = useState(String(doc.aspect.w));
  const [ch, setCh] = useState(String(doc.aspect.h));
  const outerMode = doc.outer.type === "none" ? "none" : JSON.stringify(doc.outer) === JSON.stringify(doc.background) ? "match" : "color";
  const fx = doc.effects;
  const cut = doc.removeBg && hasMask;

  return (
    <div>
      <PanelSection title="Shape">
        <div className="grid grid-cols-4 gap-2">
          {SHAPES.map((s) => (
            <button
              key={s.id}
              onClick={() => update({ shape: s.id })}
              aria-pressed={doc.shape === s.id}
              className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[11px] font-medium transition ${doc.shape === s.id ? "border-brand bg-brand-50 text-brand" : "border-line text-ink hover:border-brand-2/50"}`}
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
                {s.icon}
              </svg>
              {s.label}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <Slider label="Padding" value={Math.round(doc.padding * 100)} min={0} max={25} unit="%" defaultValue={3} onChange={(v) => update({ padding: v / 100 }, "padding")} />
        </div>
      </PanelSection>

      <PanelSection title="Canvas size">
        <Segmented
          label="Aspect ratio"
          value={custom ? "custom" : `${doc.aspect.w}:${doc.aspect.h}`}
          onChange={(v) => {
            if (v === "custom") return setCustom(true);
            setCustom(false);
            const r = RATIOS.find((x) => x.id === v)!;
            update({ aspect: { w: r.w, h: r.h } });
          }}
          options={[...RATIOS.map((r) => ({ value: r.id, label: r.id })), { value: "custom", label: "Custom" }]}
        />
        {custom && (
          <div className="mt-3 flex items-end gap-2">
            {[
              ["Width", cw, setCw],
              ["Height", ch, setCh],
            ].map(([l, v, set]) => (
              <label key={l as string} className="flex-1">
                <span className="text-[11px] text-muted">{l as string}</span>
                <input
                  type="number"
                  min={1}
                  value={v as string}
                  onChange={(e) => (set as (s: string) => void)(e.target.value)}
                  className="w-full rounded-lg border border-line px-2 py-1.5 text-sm focus:border-brand-2 focus:outline-none"
                />
              </label>
            ))}
            <button
              onClick={() => {
                const w = Number(cw);
                const h = Number(ch);
                if (w > 0 && h > 0 && w / h <= 4 && h / w <= 4) update({ aspect: { w, h } });
              }}
              className="rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white"
            >
              Apply
            </button>
          </div>
        )}
      </PanelSection>

      <PanelSection title="Outside the shape">
        <Segmented
          label="Outside the shape"
          value={outerMode}
          onChange={(v) => {
            if (v === "none") update({ outer: { type: "none" } });
            if (v === "match") update({ outer: doc.background });
            if (v === "color") update({ outer: { type: "solid", color: "#FFFFFF" } });
          }}
          options={[
            { value: "none", label: "Transparent" },
            { value: "match", label: "Background" },
            { value: "color", label: "Colour" },
          ]}
        />
        {outerMode === "color" && doc.outer.type === "solid" && (
          <div className="mt-3">
            <ColorField label="Outside colour" value={doc.outer.color} onChange={(c) => update({ outer: { type: "solid", color: c } }, "outer-c")} />
          </div>
        )}
      </PanelSection>

      <PanelSection
        title="Position"
        action={
          <button onClick={() => update({ subject: { x: 0, y: 0, scale: 1, rotation: 0 } })} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-surface hover:text-brand">
            <Crosshair className="size-3.5" /> Reset
          </button>
        }
      >
        <p className="mb-1 text-xs text-muted">Tip: drag the photo on the canvas; scroll or pinch to zoom.</p>
        <SubjectPositionControls />
        <Slider label="Rotate" value={doc.subject.rotation} min={-180} max={180} unit="°" defaultValue={0} onChange={(v) => update({ subject: { rotation: v } }, "subject-rot")} />
        <button
          onClick={() => update({ subject: { flip: !doc.subject.flip } })}
          aria-pressed={doc.subject.flip}
          className={`mt-2 flex w-full items-center justify-center gap-2 rounded-xl border py-2 text-sm font-medium ${doc.subject.flip ? "border-brand bg-brand-50 text-brand" : "border-line hover:border-brand-2/50"}`}
        >
          <FlipHorizontal2 className="size-4" /> Flip horizontally
        </button>
      </PanelSection>

      <PanelSection title="Subject effects">
        {!cut && <p className="mb-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand">These need a removed background.</p>}
        <fieldset disabled={!cut} className="disabled:opacity-50">
          <Toggle
            checked={fx.popOut}
            onChange={(v) => update((d) => ({ ...d, effects: { ...d.effects, popOut: v }, padding: v ? Math.max(d.padding, 0.12) : d.padding }))}
            label="Pop-out"
            description="Your head breaks out of the frame"
          />
          <Slider label="Subject shadow" value={fx.subjectShadow} min={0} max={100} defaultValue={0} onChange={(v) => update({ effects: { subjectShadow: v } }, "fx-subsh")} />
          <Slider label="Sticker outline" value={fx.subjectOutline} min={0} max={40} defaultValue={0} onChange={(v) => update({ effects: { subjectOutline: v } }, "fx-subol")} />
          {fx.subjectOutline > 0 && <ColorField label="Outline colour" value={fx.subjectOutlineColor} onChange={(c) => update({ effects: { subjectOutlineColor: c } }, "fx-subolc")} />}
        </fieldset>
      </PanelSection>
    </div>
  );
}
