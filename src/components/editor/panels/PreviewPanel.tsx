"use client";
// Platform previews: visual approximations of where a profile picture appears.
// These are generic mock-ups, not reproductions of the platforms' real interfaces.
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Info } from "lucide-react";
import { PlatformBadge } from "@/components/site/PlatformBadge";
import { createCanvas } from "@/lib/editor/imageOps";
import { prepareInput } from "@/lib/editor/pipeline";
import { renderComposition } from "@/lib/editor/render";
import { useEditor } from "@/lib/editor/store";
import { PLATFORMS, getPlatform, type PlatformId } from "@/lib/platforms";
import { useExportPrefs } from "../exportPrefs";
import { PanelSection, Segmented, Toggle } from "../ui";
import { SubjectPositionControls } from "./ShapesPanel";

function useRenderedUrl(size = 360) {
  const doc = useEditor((s) => s.doc);
  const assets = useEditor((s) => s.assets);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const H = Math.round((size * doc.aspect.h) / doc.aspect.w);
      const c = createCanvas(size, H);
      const ctx = c.getContext("2d");
      if (!ctx) return;
      renderComposition(ctx, size, H, prepareInput(doc, assets, 800));
      setUrl(c.toDataURL("image/png"));
    }, 120);
    return () => clearTimeout(t);
  }, [doc, assets, size]);
  return url;
}

function Avatar({ url, size, ring, className = "" }: { url: string | null; size: number; ring?: string; className?: string }) {
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-[#ddd] ${className}`} style={{ width: size, height: size, boxShadow: ring ? `0 0 0 ${Math.max(2, size / 28)}px ${ring}` : undefined }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="" className="size-full object-cover" />}
    </span>
  );
}

const Line = ({ w, dark }: { w: string; dark?: boolean }) => <span className={`block h-2 rounded-full ${dark ? "bg-white/15" : "bg-black/10"}`} style={{ width: w }} />;

export function PlatformMock({ id, url }: { id: PlatformId; url: string | null }) {
  switch (id) {
    case "linkedin":
      return (
        <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
          <div className="h-16 bg-gradient-to-r from-[#A0B4C8] to-[#C9D6E2]" />
          <div className="px-4 pb-4">
            <Avatar url={url} size={88} ring="#fff" className="-mt-11" />
            <p className="mt-2 text-[15px] font-semibold text-black/90">Your Name</p>
            <p className="text-xs text-black/60">Professional headline · City</p>
            <div className="mt-3 flex gap-2">
              <span className="rounded-full bg-[#0A66C2] px-3 py-1 text-[11px] font-semibold text-white">Open to</span>
              <span className="rounded-full border border-[#0A66C2] px-3 py-1 text-[11px] font-semibold text-[#0A66C2]">Add section</span>
            </div>
          </div>
        </div>
      );
    case "instagram":
      return (
        <div className="rounded-xl border border-black/10 bg-white p-4">
          <div className="flex items-center gap-5">
            <span className="rounded-full bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5] p-[3px]">
              <span className="block rounded-full bg-white p-[2px]">
                <Avatar url={url} size={72} />
              </span>
            </span>
            <div className="grid flex-1 grid-cols-3 text-center text-xs">
              {[
                ["128", "posts"],
                ["2.4k", "followers"],
                ["312", "following"],
              ].map(([n, l]) => (
                <div key={l}>
                  <p className="font-semibold text-black">{n}</p>
                  <p className="text-black/60">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 text-[13px] font-semibold text-black">yourname</p>
          <div className="mt-1.5 space-y-1.5">
            <Line w="80%" />
            <Line w="55%" />
          </div>
        </div>
      );
    case "youtube":
      return (
        <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
          <div className="h-14 bg-gradient-to-r from-[#3a3a3a] to-[#6b6b6b]" />
          <div className="flex items-center gap-3 p-4">
            <Avatar url={url} size={64} />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold text-black">Your Channel</p>
              <p className="text-xs text-black/60">@yourchannel · 12K subscribers</p>
            </div>
            <span className="rounded-full bg-black px-3 py-1.5 text-[11px] font-semibold text-white">Subscribe</span>
          </div>
        </div>
      );
    case "whatsapp":
      return (
        <div className="overflow-hidden rounded-xl border border-black/10 bg-[#EFEAE2]">
          <div className="flex items-center gap-3 bg-[#008069] px-3 py-2.5 text-white">
            <Avatar url={url} size={38} />
            <div>
              <p className="text-sm font-semibold">Your Name</p>
              <p className="text-[11px] text-white/80">online</p>
            </div>
          </div>
          <div className="space-y-2 p-3">
            <p className="w-3/4 rounded-lg bg-white px-3 py-2 text-xs text-black/80 shadow-sm">Love the new profile picture!</p>
            <p className="ml-auto w-2/3 rounded-lg bg-[#D9FDD3] px-3 py-2 text-xs text-black/80 shadow-sm">Thanks, made it in a minute 🙌</p>
          </div>
        </div>
      );
    case "facebook":
      return (
        <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
          <div className="h-20 bg-gradient-to-br from-[#c7d2e4] to-[#8ea3c7]" />
          <div className="px-4 pb-4">
            <Avatar url={url} size={96} ring="#fff" className="-mt-12" />
            <p className="mt-2 text-lg font-bold text-black">Your Name</p>
            <p className="text-xs text-black/60">1.2K friends</p>
          </div>
        </div>
      );
    case "discord":
      return (
        <div className="overflow-hidden rounded-xl bg-[#232428]">
          <div className="h-14 bg-[#5865F2]" />
          <div className="px-4 pb-4">
            <span className="relative -mt-10 inline-block">
              <Avatar url={url} size={76} ring="#232428" />
              <span className="absolute bottom-0.5 right-0.5 size-5 rounded-full border-[4px] border-[#232428] bg-[#23A55A]" />
            </span>
            <div className="mt-2 rounded-lg bg-[#111214] p-3">
              <p className="text-[15px] font-semibold text-white">yourname</p>
              <p className="text-xs text-white/60">Playing something cool</p>
            </div>
          </div>
        </div>
      );
    case "x":
      return (
        <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
          <div className="h-16 bg-[#CFD9DE]" />
          <div className="px-4 pb-4">
            <div className="flex items-end justify-between">
              <Avatar url={url} size={80} ring="#fff" className="-mt-10" />
              <span className="rounded-full border border-black/20 px-3 py-1 text-[11px] font-bold text-black">Edit profile</span>
            </div>
            <p className="mt-2 text-[15px] font-bold text-black">Your Name</p>
            <p className="text-xs text-black/50">@yourname</p>
          </div>
        </div>
      );
    case "gmail":
      return (
        <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
          <div className="flex items-center justify-between border-b border-black/5 px-3 py-2">
            <Line w="40%" />
            <Avatar url={url} size={30} />
          </div>
          {[0, 1].map((i) => (
            <div key={i} className="flex items-center gap-3 border-b border-black/5 px-3 py-2.5 last:border-b-0">
              <Avatar url={url} size={36} />
              <div className="flex-1 space-y-1.5">
                <p className="text-[13px] font-semibold text-black">Your Name</p>
                <Line w={i ? "60%" : "80%"} />
              </div>
            </div>
          ))}
        </div>
      );
  }
}

export function PreviewPanel({ initial }: { initial?: PlatformId }) {
  const [pid, setPid] = useState<PlatformId>(initial ?? "linkedin");
  const [safe, setSafe] = useState(true);
  const [mode, setMode] = useState<"single" | "all">("single");
  const url = useRenderedUrl(360);
  const p = getPlatform(pid)!;
  const setPrefs = useExportPrefs((s) => s.set);

  const idx = PLATFORMS.findIndex((x) => x.id === pid);
  const step = (d: number) => setPid(PLATFORMS[(idx + d + PLATFORMS.length) % PLATFORMS.length].id);

  return (
    <div>
      <section className="border-b border-line px-4 py-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[13px] font-semibold text-ink">Choose a platform</h3>
          <Segmented
            label="Preview mode"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "single", label: "Single" },
              { value: "all", label: "All" },
            ]}
          />
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {PLATFORMS.map((x) => {
            const on = mode === "single" && pid === x.id;
            return (
              <button
                key={x.id}
                onClick={() => {
                  setPid(x.id);
                  setMode("single");
                }}
                aria-pressed={on}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-1 py-2.5 text-[11px] font-medium transition ${
                  on ? "border-transparent text-ink shadow-[0_6px_18px_-10px_var(--c)] ring-2 ring-[var(--c)]" : "border-line text-ink/75 hover:-translate-y-0.5 hover:border-transparent hover:shadow-[var(--shadow-soft)]"
                }`}
                style={{ ["--c" as string]: x.color, background: on ? `color-mix(in srgb, ${x.color} 9%, white)` : undefined }}
              >
                <PlatformBadge p={x} size={34} />
                <span className="w-full truncate text-center">{x.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {mode === "single" ? (
        <section className="border-b border-line px-4 py-4">
          <div className="relative overflow-hidden rounded-2xl p-4" style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${p.color} 16%, white) 0%, #F6F5FA 70%)` }}>
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                <PlatformBadge p={p} size={22} /> {p.name}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-success">
                <span className="size-1.5 animate-pulse rounded-full bg-success" /> Live
              </span>
            </div>
            <div style={{ zoom: 1.18, width: `${100 / 1.18}%` }}>
              <PlatformMock id={pid} url={url} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <button onClick={() => step(-1)} className="grid size-8 place-items-center rounded-full bg-white text-ink shadow-sm hover:text-brand" aria-label="Previous platform">
                <ChevronLeft className="size-4" />
              </button>
              <span className="flex gap-1.5" aria-hidden>
                {PLATFORMS.map((x) => (
                  <span key={x.id} className="h-1.5 rounded-full transition-all" style={{ width: x.id === pid ? 16 : 6, background: x.id === pid ? p.color : "#D9D6E3" }} />
                ))}
              </span>
              <button onClick={() => step(1)} className="grid size-8 place-items-center rounded-full bg-white text-ink shadow-sm hover:text-brand" aria-label="Next platform">
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
          <div className="mt-4">
            <p className="mb-2 text-[12px] font-medium text-ink/80">How it reads at real sizes</p>
            <div className="flex items-end justify-between rounded-xl border border-line px-3 py-3">
              {[96, 64, 40, 24].map((sz) => (
                <span key={sz} className="flex flex-col items-center gap-1.5 text-[10px] tabular-nums text-muted">
                  <span className="overflow-hidden rounded-full ring-1 ring-black/5" style={{ width: sz, height: sz }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {url && <img src={url} alt="" className="size-full object-cover" />}
                  </span>
                  {sz}px
                </span>
              ))}
            </div>
          </div>
          <p className="mt-3 flex gap-1.5 text-[11px] leading-snug text-muted">
            <Info className="mt-px size-3.5 shrink-0" /> Approximate preview for guidance only; not the platform&apos;s actual interface.
          </p>
        </section>
      ) : (
        <section className="border-b border-line px-4 py-4">
          <ul className="grid grid-cols-2 gap-3">
            {PLATFORMS.map((x) => (
              <li key={x.id}>
                <button
                  onClick={() => {
                    setPid(x.id);
                    setMode("single");
                  }}
                  className="group w-full text-left"
                  aria-label={`Open ${x.name} preview`}
                >
                  <div className="pointer-events-none overflow-hidden rounded-xl ring-1 ring-line transition group-hover:ring-2 group-hover:ring-brand-2">
                    <div style={{ zoom: 0.56, width: `${100 / 0.56}%` }}>
                      <PlatformMock id={x.id} url={url} />
                    </div>
                  </div>
                  <span className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                    <PlatformBadge p={x} size={16} /> {x.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex gap-1.5 text-[11px] leading-snug text-muted">
            <Info className="mt-px size-3.5 shrink-0" /> Approximate previews; not the platforms&apos; actual interfaces.
          </p>
        </section>
      )}

      <PanelSection title="Circle crop & safe area">
        <div className="flex justify-center py-1">
          <div className="relative size-44 shrink-0 overflow-hidden rounded-full bg-surface ring-1 ring-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {url && <img src={url} alt="Circular crop preview" className="size-full object-cover" />}
            {safe && <span className="pointer-events-none absolute inset-[12%] rounded-full border-2 border-dashed border-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.25)]" />}
          </div>
        </div>
        <Toggle checked={safe} onChange={setSafe} label="Show safe area" description="Keep your face inside the dashed circle" />
        <SubjectPositionControls />
      </PanelSection>

      <PanelSection title="Recommended export">
        <p className="text-sm text-ink">
          {p.name}: <span className="font-semibold">{p.recommended} × {p.recommended} px</span> or larger
        </p>
        <p className="mt-1 text-xs text-muted">{p.note}</p>
        <button
          onClick={() => setPrefs({ size: "custom", customW: p.recommended, customH: p.recommended, suffix: p.id, open: true })}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-2/40 py-2 text-sm font-semibold text-brand hover:bg-brand-50"
        >
          <Download className="size-4" /> Export for {p.name}
        </button>
      </PanelSection>
    </div>
  );
}
