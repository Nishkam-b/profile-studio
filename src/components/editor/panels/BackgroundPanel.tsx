"use client";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, Heart, ImagePlus, Loader2, Plus, Trash2, Wand2, X } from "lucide-react";
import { brandKit, useBrandKit } from "@/lib/brandkit";
import { getRemovalProvider } from "@/lib/bg/providers";
import { ACCEPT_ATTR, UploadError } from "@/lib/editor/assets";
import { PATTERNS } from "@/lib/editor/patterns";
import { useEditor } from "@/lib/editor/store";
import type { Fill, GradientStop } from "@/lib/editor/types";
import { runBackgroundRemoval, setBackgroundImage } from "../actions";
import { fillToCss } from "../fillCss";
import { Chip, ColorField, PanelSection, Segmented, Slider, Toggle } from "../ui";

const SOLIDS = ["#FFFFFF", "#F3F4F6", "#D1D5DB", "#171525", "#6D28D9", "#8B5CF6", "#C4B5FD", "#1E3A8A", "#2563EB", "#38BDF8", "#0F766E", "#22C55E", "#A3E635", "#FACC15", "#FB923C", "#EF4444", "#F472B6", "#F5E6D3"];

const GRADIENTS: Fill[] = [
  { type: "gradient", kind: "linear", angle: 135, stops: [{ color: "#A78BFA", pos: 0 }, { color: "#6D28D9", pos: 1 }] },
  { type: "gradient", kind: "linear", angle: 135, stops: [{ color: "#FDBA74", pos: 0 }, { color: "#F472B6", pos: 1 }] },
  { type: "gradient", kind: "linear", angle: 135, stops: [{ color: "#C084FC", pos: 0 }, { color: "#DB2777", pos: 1 }] },
  { type: "gradient", kind: "linear", angle: 160, stops: [{ color: "#FBCFE8", pos: 0 }, { color: "#F9A8D4", pos: 1 }] },
  { type: "gradient", kind: "linear", angle: 135, stops: [{ color: "#67E8F9", pos: 0 }, { color: "#2563EB", pos: 1 }] },
  { type: "gradient", kind: "linear", angle: 135, stops: [{ color: "#F0ABFC", pos: 0 }, { color: "#A855F7", pos: 0.5 }, { color: "#6366F1", pos: 1 }] },
  { type: "gradient", kind: "linear", angle: 90, stops: [{ color: "#A78BFA", pos: 0 }, { color: "#7C3AED", pos: 1 }] },
  { type: "gradient", kind: "linear", angle: 135, stops: [{ color: "#4ADE80", pos: 0 }, { color: "#0EA5E9", pos: 1 }] },
  { type: "gradient", kind: "radial", angle: 0, stops: [{ color: "#F4F4F6", pos: 0 }, { color: "#B8BCC6", pos: 1 }] },
  { type: "gradient", kind: "radial", angle: 0, stops: [{ color: "#2B4C9B", pos: 0 }, { color: "#0F1B3D", pos: 1 }] },
  { type: "gradient", kind: "linear", angle: 180, stops: [{ color: "#FBC2EB", pos: 0 }, { color: "#A6C1EE", pos: 1 }] },
  { type: "gradient", kind: "linear", angle: 180, stops: [{ color: "#1E1B4B", pos: 0 }, { color: "#6D28D9", pos: 0.5 }, { color: "#DB2777", pos: 1 }] },
];

const DIRECTIONS = [
  { a: 0, l: "↑" },
  { a: 45, l: "↗" },
  { a: 90, l: "→" },
  { a: 135, l: "↘" },
  { a: 180, l: "↓" },
  { a: 225, l: "↙" },
  { a: 270, l: "←" },
  { a: 315, l: "↖" },
];

type Tab = "solid" | "gradient" | "pattern" | "image" | "photo" | "none";

export function BackgroundPanel() {
  const doc = useEditor((s) => s.doc);
  const assets = useEditor((s) => s.assets);
  const removal = useEditor((s) => s.removal);
  const update = useEditor((s) => s.update);
  const kit = useBrandKit();
  const bg = doc.background;
  const [tab, setTab] = useState<Tab>(bg.type);
  useEffect(() => setTab(bg.type), [bg.type]);
  const [bgError, setBgError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const provider = getRemovalProvider();
  const busy = removal.status === "loading-model" || removal.status === "processing";
  const setBg = (f: Fill, key = "bg") => update({ background: f }, key);

  const switchTab = (t: Tab) => {
    setTab(t);
    if (t === bg.type) return;
    if (t === "solid") setBg({ type: "solid", color: "#8B5CF6" });
    if (t === "gradient") setBg(GRADIENTS[0]);
    if (t === "pattern") setBg({ type: "pattern", pattern: "dots", color: "#FFFFFF", background: "#8B5CF6", scale: 1, opacity: 0.35 });
    if (t === "image" && assets?.bgImage) setBg({ type: "image", blur: 0, zoom: 1, x: 0, y: 0 });
    if (t === "photo") setBg({ type: "photo", blur: 45 });
    if (t === "none") setBg({ type: "none" });
  };

  const onBgFile = async (f: File | undefined) => {
    if (!f) return;
    setBgError(null);
    try {
      await setBackgroundImage(f);
    } catch (e) {
      setBgError(e instanceof UploadError ? e.message : "Could not load that image.");
    }
  };

  return (
    <div>
      <PanelSection title="Remove background">
        {!assets?.mask ? (
          <div>
            {removal.status === "error" ? (
              <div className="mb-3 flex gap-2 rounded-xl bg-red-50 p-3 text-[13px] text-red-700" role="alert">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{removal.message}</span>
              </div>
            ) : null}
            <button
              onClick={() => runBackgroundRemoval()}
              disabled={busy || !assets}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5B21B6] disabled:opacity-70"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
              {busy ? `${Math.round(("progress" in removal ? removal.progress : 0) * 100)}% · ${"message" in removal ? removal.message : ""}` : removal.status === "error" ? "Try again" : "Remove background"}
            </button>
            <p className="mt-2 text-xs leading-relaxed text-muted">{provider.disclosure}</p>
          </div>
        ) : (
          <div>
            <Toggle checked={doc.removeBg} onChange={(v) => update({ removeBg: v })} label="Background removed" description={doc.removeBg ? "Showing your cut-out" : "Showing the original photo"} />
            {doc.removeBg && (
              <div className="mt-2">
                <Slider label="Edge sharpness" value={doc.mask.contrast} min={0} max={100} defaultValue={0} onChange={(v) => update({ mask: { contrast: v } }, "mask-c")} />
                <Slider label="Edge shift" value={doc.mask.shift} min={-30} max={30} defaultValue={0} onChange={(v) => update({ mask: { shift: v } }, "mask-s")} />
                <Slider label="Feather" value={doc.mask.feather} min={0} max={10} defaultValue={0} onChange={(v) => update({ mask: { feather: v } }, "mask-f")} />
                <p className="mt-1 text-xs text-muted">Negative edge shift trims halos; positive keeps more hair. Brush-based touch-up isn&apos;t available yet.</p>
              </div>
            )}
          </div>
        )}
      </PanelSection>

      <PanelSection
        title="Background"
        action={
          <button
            onClick={() => {
              const ok = brandKit.addBackground(bg);
              setSaved(ok);
              setTimeout(() => setSaved(false), 1500);
            }}
            disabled={bg.type === "none" || bg.type === "image"}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-surface hover:text-brand disabled:opacity-40"
            title="Save to Brand Kit"
          >
            <Heart className={`size-3.5 ${saved ? "fill-brand text-brand" : ""}`} /> {saved ? "Saved" : "Favourite"}
          </button>
        }
      >
        {!doc.removeBg && bg.type !== "none" && (
          <p className="mb-3 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand">Your photo covers the background. Remove the background to see it.</p>
        )}
        <div className="no-scrollbar -mx-1 mb-4 flex gap-1 overflow-x-auto px-1">
          {(
            [
              ["solid", "Color"],
              ["gradient", "Gradient"],
              ["pattern", "Pattern"],
              ["image", "Image"],
              ["photo", "Blur"],
              ["none", "Transparent"],
            ] as [Tab, string][]
          ).map(([t, l]) => (
            <Chip key={t} active={tab === t} onClick={() => switchTab(t)}>
              {l}
            </Chip>
          ))}
        </div>

        {tab === "solid" && (
          <div>
            <div className="grid grid-cols-6 gap-2">
              {[...kit.colors.slice(0, 6), ...SOLIDS].map((c, i) => (
                <button
                  key={`${c}-${i}`}
                  onClick={() => setBg({ type: "solid", color: c })}
                  aria-label={`Colour ${c}`}
                  className={`aspect-square rounded-lg border border-black/5 transition hover:scale-105 ${bg.type === "solid" && bg.color.toUpperCase() === c.toUpperCase() ? "ring-2 ring-brand ring-offset-2" : ""}`}
                  style={{ background: c }}
                />
              ))}
            </div>
            <div className="mt-4">
              <ColorField label="Custom colour" value={bg.type === "solid" ? bg.color : "#8B5CF6"} onChange={(c) => setBg({ type: "solid", color: c }, "bg-color")} />
            </div>
          </div>
        )}

        {tab === "gradient" && bg.type === "gradient" && <GradientEditor fill={bg} onChange={(f, k) => setBg(f, k)} />}

        {tab === "pattern" && bg.type === "pattern" && (
          <div>
            <div className="grid grid-cols-3 gap-2">
              {PATTERNS.map((p) => (
                <Chip key={p.id} active={bg.pattern === p.id} onClick={() => setBg({ ...bg, pattern: p.id })}>
                  {p.label}
                </Chip>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <ColorField label="Pattern" value={bg.color} onChange={(c) => setBg({ ...bg, color: c }, "pat-c")} />
              <ColorField label="Background" value={bg.background} onChange={(c) => setBg({ ...bg, background: c }, "pat-b")} />
            </div>
            <div className="mt-2">
              <Slider label="Scale" value={bg.scale} min={0.4} max={2.5} step={0.05} defaultValue={1} onChange={(v) => setBg({ ...bg, scale: v }, "pat-s")} />
              <Slider label="Opacity" value={Math.round(bg.opacity * 100)} min={5} max={100} unit="%" onChange={(v) => setBg({ ...bg, opacity: v / 100 }, "pat-o")} />
            </div>
          </div>
        )}

        {tab === "image" && (
          <div>
            <input ref={fileRef} type="file" accept={ACCEPT_ATTR} className="sr-only" tabIndex={-1} onChange={(e) => onBgFile(e.target.files?.[0])} />
            {assets?.bgImage ? (
              <div className="flex gap-2">
                <button onClick={() => fileRef.current?.click()} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-medium hover:border-brand-2/50">
                  <ImagePlus className="size-4" /> Replace image
                </button>
                <button
                  onClick={() => {
                    const s = useEditor.getState();
                    if (s.assets) s.setAssets({ ...s.assets, bgImage: null, bgSource: null });
                    setBg({ type: "solid", color: "#F3F4F6" });
                    setTab("solid");
                  }}
                  className="grid size-10 place-items-center rounded-xl border border-line text-muted hover:text-red-600"
                  aria-label="Remove background image"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ) : (
              <button onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed border-line px-3 py-6 text-sm text-muted hover:border-brand-2/60 hover:text-ink">
                <ImagePlus className="size-5" /> Upload a background image
                <span className="text-xs">JPG, PNG or WebP</span>
              </button>
            )}
            {bgError && <p className="mt-2 text-xs text-red-600" role="alert">{bgError}</p>}
            {bg.type === "image" && assets?.bgImage && (
              <div className="mt-3">
                <Slider label="Blur" value={bg.blur} min={0} max={100} defaultValue={0} onChange={(v) => setBg({ ...bg, blur: v }, "img-b")} />
                <Slider label="Zoom" value={bg.zoom} min={1} max={3} step={0.01} defaultValue={1} onChange={(v) => setBg({ ...bg, zoom: v }, "img-z")} />
                <Slider label="Horizontal" value={bg.x} min={-0.5} max={0.5} step={0.01} defaultValue={0} onChange={(v) => setBg({ ...bg, x: v }, "img-x")} />
                <Slider label="Vertical" value={bg.y} min={-0.5} max={0.5} step={0.01} defaultValue={0} onChange={(v) => setBg({ ...bg, y: v }, "img-y")} />
              </div>
            )}
          </div>
        )}

        {tab === "photo" && bg.type === "photo" && (
          <div>
            <p className="mb-2 text-xs text-muted">Uses your own photo, blurred, for a soft portrait-mode look.</p>
            <Slider label="Blur" value={bg.blur} min={0} max={100} defaultValue={45} onChange={(v) => setBg({ ...bg, blur: v }, "photo-b")} />
          </div>
        )}

        {tab === "none" && <p className="text-xs leading-relaxed text-muted">Transparent background. Download as PNG or WebP to keep the transparency (JPG is flattened onto white).</p>}
      </PanelSection>
    </div>
  );
}

function GradientEditor({ fill, onChange }: { fill: Extract<Fill, { type: "gradient" }>; onChange: (f: Fill, key?: string) => void }) {
  const setStop = (i: number, patch: Partial<GradientStop>, key: string) => onChange({ ...fill, stops: fill.stops.map((s, j) => (j === i ? { ...s, ...patch } : s)) }, key);
  return (
    <div>
      <div className="grid grid-cols-6 gap-2">
        {GRADIENTS.map((g, i) => (
          <button key={i} onClick={() => onChange(g)} aria-label={`Gradient preset ${i + 1}`} className="aspect-square rounded-lg border border-black/5 transition hover:scale-105" style={{ background: fillToCss(g) }} />
        ))}
      </div>
      <div className="mt-4">
        <Segmented
          label="Gradient type"
          value={fill.kind}
          onChange={(k) => onChange({ ...fill, kind: k })}
          options={[
            { value: "linear", label: "Linear" },
            { value: "radial", label: "Radial" },
          ]}
        />
      </div>
      {fill.kind === "linear" && (
        <div className="mt-3">
          <p className="mb-1.5 text-[13px] text-ink/80">Direction</p>
          <div className="grid grid-cols-8 gap-1">
            {DIRECTIONS.map((d) => (
              <button
                key={d.a}
                onClick={() => onChange({ ...fill, angle: d.a })}
                className={`rounded-lg border py-1.5 text-sm ${fill.angle === d.a ? "border-brand bg-brand-50 text-brand" : "border-line hover:border-brand-2/50"}`}
                aria-label={`Angle ${d.a} degrees`}
              >
                {d.l}
              </button>
            ))}
          </div>
          <Slider label="Angle" value={fill.angle} min={0} max={359} unit="°" onChange={(v) => onChange({ ...fill, angle: v }, "grad-a")} />
        </div>
      )}
      <div className="mt-3 space-y-3">
        <div className="h-3 rounded-full border border-black/5" style={{ background: fillToCss({ ...fill, kind: "linear", angle: 90 }) }} />
        {fill.stops.map((s, i) => (
          <div key={i} className="rounded-xl border border-line p-2.5">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <ColorField label={`Stop ${i + 1}`} value={s.color} onChange={(c) => setStop(i, { color: c }, `stop-c${i}`)} />
              </div>
              {fill.stops.length > 2 && (
                <button onClick={() => onChange({ ...fill, stops: fill.stops.filter((_, j) => j !== i) })} className="grid size-7 place-items-center rounded-md text-muted hover:text-red-600" aria-label={`Remove stop ${i + 1}`}>
                  <X className="size-4" />
                </button>
              )}
            </div>
            <Slider label="Position" value={Math.round(s.pos * 100)} min={0} max={100} unit="%" onChange={(v) => setStop(i, { pos: v / 100 }, `stop-p${i}`)} />
          </div>
        ))}
        {fill.stops.length < 4 && (
          <button
            onClick={() => onChange({ ...fill, stops: [...fill.stops, { color: "#FFFFFF", pos: 0.5 }].sort((a, b) => a.pos - b.pos) })}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-2 text-xs font-medium text-muted hover:border-brand-2/60 hover:text-brand"
          >
            <Plus className="size-3.5" /> Add colour stop
          </button>
        )}
      </div>
    </div>
  );
}
