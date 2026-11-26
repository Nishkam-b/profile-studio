"use client";
// Platform previews: visual approximations of where a profile picture appears.
// These are generic mock-ups, not reproductions of the platforms' real interfaces.
import { useEffect, useState } from "react";
import { Download, Info } from "lucide-react";
import { PlatformBadge } from "@/components/site/PlatformBadge";
import { createCanvas } from "@/lib/editor/imageOps";
import { prepareInput } from "@/lib/editor/pipeline";
import { renderComposition } from "@/lib/editor/render";
import { useEditor } from "@/lib/editor/store";
import { PLATFORMS, getPlatform, type PlatformId } from "@/lib/platforms";
import { useExportPrefs } from "../exportPrefs";
import { PanelSection, Toggle } from "../ui";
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
  const url = useRenderedUrl(360);
  const p = getPlatform(pid)!;
  const setPrefs = useExportPrefs((s) => s.set);

  return (
    <div>
      <PanelSection title="Platform preview">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {PLATFORMS.map((x) => (
            <button
              key={x.id}
              onClick={() => setPid(x.id)}
              aria-pressed={pid === x.id}
              className={`flex shrink-0 flex-col items-center gap-1 rounded-xl px-1.5 py-1.5 text-[11px] font-medium ${pid === x.id ? "bg-brand-50 text-brand" : "text-ink hover:bg-surface"}`}
            >
              <PlatformBadge p={x} size={32} />
              {x.name}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <PlatformMock id={pid} url={url} />
        </div>
        <p className="mt-2 flex gap-1.5 text-[11px] leading-snug text-muted">
          <Info className="mt-px size-3.5 shrink-0" /> Approximate preview for guidance only; not the platform&apos;s actual interface.
        </p>
      </PanelSection>

      <PanelSection title="Circle crop & safe area">
        <div className="flex items-center gap-4">
          <div className="relative size-32 shrink-0 overflow-hidden rounded-full bg-surface ring-1 ring-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {url && <img src={url} alt="Circular crop preview" className="size-full object-cover" />}
            {safe && <span className="pointer-events-none absolute inset-[12%] rounded-full border-2 border-dashed border-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.25)]" />}
          </div>
          <div className="flex flex-col items-start gap-2">
            {[48, 32].map((s) => (
              <span key={s} className="flex items-center gap-2 text-[11px] text-muted">
                <span className="overflow-hidden rounded-full" style={{ width: s, height: s }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {url && <img src={url} alt="" className="size-full object-cover" />}
                </span>
                {s}px
              </span>
            ))}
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
