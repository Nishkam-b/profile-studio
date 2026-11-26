"use client";
import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { CompositionPreview } from "@/components/shared/CompositionPreview";
import { brandKit, useBrandKit } from "@/lib/brandkit";
import { normalizeDoc } from "@/lib/editor/defaults";
import { useEditor } from "@/lib/editor/store";
import { runBackgroundRemoval } from "../actions";
import { fillToCss } from "../fillCss";
import { ColorField, PanelSection } from "../ui";

export function BrandKitPanel() {
  const kit = useBrandKit();
  const doc = useEditor((s) => s.doc);
  const assets = useEditor((s) => s.assets);
  const update = useEditor((s) => s.update);
  const setDoc = useEditor((s) => s.setDoc);
  const [color, setColor] = useState("#6D28D9");
  const [name, setName] = useState("");

  return (
    <div>
      <PanelSection title="Saved styles">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            brandKit.addStyle(name, doc);
            setName("");
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name this style"
            maxLength={40}
            aria-label="Style name"
            className="min-w-0 flex-1 rounded-xl border border-line px-3 py-2 text-sm focus:border-brand-2 focus:outline-none"
          />
          <button className="rounded-xl bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-[#5B21B6]">Save</button>
        </form>
        {kit.styles.length === 0 ? (
          <p className="mt-3 text-xs text-muted">Save a combination of background, border, shape and effects to reuse it on any photo.</p>
        ) : (
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {kit.styles.map((s) => (
              <li key={s.id} className="group relative">
                <button
                  onClick={() => {
                    const cur = useEditor.getState().doc;
                    setDoc(normalizeDoc({ ...s.doc, adjustments: s.doc.adjustments ?? cur.adjustments }));
                    if (s.doc.removeBg && !useEditor.getState().assets?.mask) void runBackgroundRemoval();
                  }}
                  className="w-full rounded-xl bg-surface p-1.5 hover:bg-brand-50"
                  title={`Apply “${s.name}”`}
                >
                  <CompositionPreview doc={normalizeDoc(s.doc)} assets={assets?.mask ? assets : undefined} size={80} alt={s.name} />
                  <span className="mt-1 block truncate text-[11px] font-medium text-ink">{s.name}</span>
                </button>
                <button
                  onClick={() => brandKit.removeStyle(s.id)}
                  className="absolute right-0.5 top-0.5 grid size-6 place-items-center rounded-full bg-white text-muted opacity-0 shadow transition hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
                  aria-label={`Delete style ${s.name}`}
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </PanelSection>

      <PanelSection title="Brand colours">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <ColorField label="Colour" value={color} onChange={setColor} />
          </div>
          <button onClick={() => brandKit.addColor(color)} className="flex items-center gap-1 rounded-xl border border-line px-3 py-2 text-sm font-medium hover:border-brand-2/50">
            <Plus className="size-4" /> Add
          </button>
        </div>
        {kit.colors.length > 0 && (
          <ul className="mt-3 grid grid-cols-6 gap-2">
            {kit.colors.map((c) => (
              <li key={c} className="group relative">
                <button onClick={() => update({ background: { type: "solid", color: c } })} className="aspect-square w-full rounded-lg border border-black/5" style={{ background: c }} title={`Use ${c} as background`} aria-label={`Use ${c} as background`} />
                <button onClick={() => brandKit.removeColor(c)} className="absolute -right-1 -top-1 hidden size-5 place-items-center rounded-full bg-white text-muted shadow group-hover:grid" aria-label={`Remove ${c}`}>
                  <X className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </PanelSection>

      <PanelSection title="Favourite backgrounds">
        {kit.backgrounds.length === 0 ? (
          <p className="text-xs text-muted">Tap “Favourite” in the Background tool to save one here.</p>
        ) : (
          <ul className="grid grid-cols-6 gap-2">
            {kit.backgrounds.map((f, i) => (
              <li key={i} className="group relative">
                <button onClick={() => update({ background: f })} className="aspect-square w-full rounded-lg border border-black/5" style={{ background: fillToCss(f) }} aria-label="Apply favourite background" />
                <button onClick={() => brandKit.removeBackground(i)} className="absolute -right-1 -top-1 hidden size-5 place-items-center rounded-full bg-white text-muted shadow group-hover:grid" aria-label="Remove favourite background">
                  <X className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </PanelSection>

      <PanelSection title="Favourite borders">
        {kit.borders.length === 0 ? (
          <p className="text-xs text-muted">Tap “Favourite” in the Borders tool to save one here.</p>
        ) : (
          <ul className="grid grid-cols-6 gap-2">
            {kit.borders.map((b, i) => (
              <li key={i} className="group relative">
                <button
                  onClick={() => update({ border: b })}
                  className="grid aspect-square w-full place-items-center rounded-lg bg-surface"
                  aria-label="Apply favourite border"
                >
                  <span
                    className="block size-[70%] rounded-full"
                    style={{ background: b.style === "solid" ? b.color : `linear-gradient(${b.angle}deg, ${b.color}, ${b.color2})`, padding: 3, WebkitMask: "radial-gradient(circle, transparent 55%, #000 57%)", mask: "radial-gradient(circle, transparent 55%, #000 57%)" }}
                  />
                </button>
                <button onClick={() => brandKit.removeBorder(i)} className="absolute -right-1 -top-1 hidden size-5 place-items-center rounded-full bg-white text-muted shadow group-hover:grid" aria-label="Remove favourite border">
                  <X className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </PanelSection>

      <div className="px-4 py-4">
        <p className="text-xs text-muted">Your Brand Kit is stored only in this browser. No account needed.</p>
        {(kit.colors.length || kit.backgrounds.length || kit.borders.length || kit.styles.length) > 0 && (
          <button
            onClick={() => confirm("Clear your whole Brand Kit from this browser?") && brandKit.clear()}
            className="mt-2 flex items-center gap-1.5 text-xs font-medium text-muted hover:text-red-600"
          >
            <Trash2 className="size-3.5" /> Clear Brand Kit
          </button>
        )}
      </div>
    </div>
  );
}
