"use client";
import { useMemo, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { CompositionPreview } from "@/components/shared/CompositionPreview";
import { normalizeDoc } from "@/lib/editor/defaults";
import { docFromTemplate, getTemplate } from "@/lib/editor/templates";

const EXAMPLES = [
  { id: "creator-violet", label: "Creator" },
  { id: "pro-studio-grey", label: "Professional" },
  { id: "min-mono", label: "Minimal" },
  { id: "fun-sunny", label: "Fun" },
];

/** Interactive comparison: both sides are rendered by the real editor engine from the same sample. */
export function BeforeAfter() {
  const [pos, setPos] = useState(50);
  const [ex, setEx] = useState(EXAMPLES[0].id);

  const { before, after } = useMemo(() => {
    const t = getTemplate(ex)!;
    const frame = { aspect: { w: 4, h: 3 }, shape: "square" as const, padding: 0, subject: { scale: 1, x: 0, y: 0.36, rotation: 0, flip: false } };
    const a = { ...docFromTemplate(t, normalizeDoc({})), ...frame, border: normalizeDoc({}).border, effects: normalizeDoc({}).effects };
    const b = normalizeDoc({ ...frame, removeBg: false });
    return { before: b, after: a };
  }, [ex]);

  return (
    <div>
      <div className="relative select-none overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-soft)]">
        <CompositionPreview doc={after} size={560} alt="After: edited profile picture" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <CompositionPreview doc={before} size={560} alt="Before: original photo" />
        </div>
        <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
          <div className="absolute inset-y-0 -ml-px w-0.5 bg-white/90" />
          <div className="absolute top-1/2 -ml-5 -mt-5 grid size-10 place-items-center rounded-full bg-white text-ink shadow-lg">
            <ChevronsLeftRight className="size-5" />
          </div>
        </div>
        <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-ink">Before</span>
        <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-ink">After</span>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Drag to compare before and after"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Example styles">
        {EXAMPLES.map((e) => (
          <button
            key={e.id}
            role="tab"
            aria-selected={ex === e.id}
            onClick={() => setEx(e.id)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${ex === e.id ? "border-brand bg-brand-50 text-brand" : "border-line bg-white text-ink hover:border-brand-2/50"}`}
          >
            {e.label}
          </button>
        ))}
      </div>
    </div>
  );
}
