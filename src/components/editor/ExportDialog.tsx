"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Download, Loader2, X } from "lucide-react";
import { CompositionPreview } from "@/components/shared/CompositionPreview";
import { downloadBlob, exportComposition, exportFileName, type ExportFormat } from "@/lib/editor/export";
import { useEditor } from "@/lib/editor/store";
import { useExportPrefs, type SizePreset } from "./exportPrefs";
import { Chip, Segmented, Slider, Toggle } from "./ui";

const RATIOS = [
  { id: "1:1", w: 1, h: 1 },
  { id: "4:5", w: 4, h: 5 },
  { id: "16:9", w: 16, h: 9 },
];

export function ExportDialog() {
  const prefs = useExportPrefs();
  const doc = useEditor((s) => s.doc);
  const assets = useEditor((s) => s.assets);
  const fileName = useEditor((s) => s.fileName);
  const update = useEditor((s) => s.update);
  const [progress, setProgress] = useState<{ p: number; label: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (prefs.open && !d.open) {
      d.showModal();
      setDone(null);
      setError(null);
    }
    if (!prefs.open && d.open) d.close();
  }, [prefs.open]);

  const custom = prefs.size === "custom";
  const width: number = custom ? prefs.customW : (prefs.size as number);
  const height = custom ? prefs.customH : Math.round(((prefs.size as number) * doc.aspect.h) / doc.aspect.w);
  const canAlpha = prefs.format !== "jpg";
  const opts = { width, height, format: prefs.format, quality: prefs.quality, transparent: prefs.transparent && canAlpha };
  const name = exportFileName(fileName, opts, prefs.suffix || undefined);
  const validSize = width >= 16 && height >= 16 && width <= 8192 && height <= 8192;

  const run = async () => {
    setError(null);
    setDone(null);
    try {
      // Custom dimensions define the canvas shape, so the export matches what you see.
      if (custom && Math.abs(width / height - doc.aspect.w / doc.aspect.h) > 0.001) update({ aspect: { w: width, h: height } });
      const d = useEditor.getState().doc;
      const blob = await exportComposition(d, assets, opts, (p, label) => setProgress({ p, label }));
      downloadBlob(blob, name);
      setDone(`${name} · ${(blob.size / 1024).toFixed(0)} KB`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed.");
    } finally {
      setProgress(null);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={() => prefs.set({ open: false, suffix: "" })}
      onClick={(e) => e.target === dialogRef.current && prefs.set({ open: false })}
      className="m-auto w-[min(560px,calc(100vw-24px))] max-w-none rounded-2xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-[#171525]/40 backdrop:backdrop-blur-sm"
      aria-labelledby="export-title"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 id="export-title" className="text-lg font-semibold">
          Download
        </h2>
        <button onClick={() => prefs.set({ open: false })} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface" aria-label="Close">
          <X className="size-5" />
        </button>
      </div>
      <div className="grid gap-5 px-5 py-5 sm:grid-cols-[160px_1fr]">
        <div>
          <div className="checkerboard overflow-hidden rounded-xl border border-line">
            {prefs.open && <CompositionPreview doc={{ ...doc, aspect: custom ? { w: width || 1, h: height || 1 } : doc.aspect }} assets={assets} size={160} alt="Export preview" eager />}
          </div>
          <p className="mt-2 text-center text-xs tabular-nums text-muted">
            {width} × {height}px
          </p>
        </div>
        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-[13px] font-medium">Format</p>
            <Segmented
              label="Format"
              value={prefs.format}
              onChange={(f: ExportFormat) => prefs.set({ format: f })}
              options={[
                { value: "png", label: "PNG" },
                { value: "jpg", label: "JPG" },
                { value: "webp", label: "WebP" },
              ]}
            />
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-medium">Size</p>
            <div className="flex flex-wrap gap-1.5">
              {([512, 1024, 2048, "custom"] as SizePreset[]).map((s) => (
                <Chip key={s} active={prefs.size === s} onClick={() => prefs.set({ size: s })}>
                  {s === "custom" ? "Custom" : `${s} × ${Math.round(((s as number) * doc.aspect.h) / doc.aspect.w)}`}
                </Chip>
              ))}
            </div>
            {custom && (
              <div className="mt-2 flex items-center gap-2">
                <input type="number" min={16} max={8192} value={prefs.customW} onChange={(e) => prefs.set({ customW: Math.round(Number(e.target.value)) })} aria-label="Width in pixels" className="w-24 rounded-lg border border-line px-2 py-1.5 text-sm" />
                <span className="text-muted">×</span>
                <input type="number" min={16} max={8192} value={prefs.customH} onChange={(e) => prefs.set({ customH: Math.round(Number(e.target.value)) })} aria-label="Height in pixels" className="w-24 rounded-lg border border-line px-2 py-1.5 text-sm" />
                <span className="text-xs text-muted">px</span>
              </div>
            )}
          </div>
          {!custom && (
            <div>
              <p className="mb-1.5 text-[13px] font-medium">Aspect ratio</p>
              <div className="flex gap-1.5">
                {RATIOS.map((r) => (
                  <Chip key={r.id} active={doc.aspect.w / doc.aspect.h === r.w / r.h} onClick={() => update({ aspect: { w: r.w, h: r.h } })}>
                    {r.id}
                  </Chip>
                ))}
                <Chip active={false} onClick={() => prefs.set({ size: "custom", customW: width, customH: height })}>
                  Custom
                </Chip>
              </div>
            </div>
          )}
          {prefs.format !== "png" && <Slider label="Quality" value={prefs.quality} min={40} max={100} unit="%" onChange={(v) => prefs.set({ quality: v })} />}
          <div className={canAlpha ? "" : "opacity-50"}>
            <Toggle
              checked={prefs.transparent && canAlpha}
              onChange={(v) => canAlpha && prefs.set({ transparent: v })}
              label="Transparent background"
              description={canAlpha ? "Drops the background fill (best with a removed background)" : "Not available for JPG"}
            />
          </div>
        </div>
      </div>
      <div className="border-t border-line px-5 py-4">
        {progress && (
          <div className="mb-3" role="status" aria-live="polite">
            <div className="flex justify-between text-xs text-muted">
              <span>{progress.label}</span>
              <span>{Math.round(progress.p * 100)}%</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-brand-100">
              <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${progress.p * 100}%` }} />
            </div>
          </div>
        )}
        {error && (
          <p className="mb-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        {done && (
          <p className="mb-3 flex items-center gap-1.5 text-sm text-success" role="status">
            <Check className="size-4" /> Downloaded {done}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-xs text-muted" title={name}>
            {name}
          </p>
          <button
            onClick={run}
            disabled={!!progress || !validSize || !assets}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-60"
          >
            {progress ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            Download {prefs.format.toUpperCase()}
          </button>
        </div>
        <p className="mt-2 text-[11px] text-muted">No watermark. Rendered on your device.</p>
      </div>
    </dialog>
  );
}
