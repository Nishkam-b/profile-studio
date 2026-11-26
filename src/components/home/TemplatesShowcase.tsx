"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CompositionPreview } from "@/components/shared/CompositionPreview";
import { TEMPLATE_CATEGORIES, TEMPLATES, type TemplateCategory } from "@/lib/editor/templates";

// A hand-picked mix for "All" so the first row shows every category.
const FEATURED = [
  "pro-studio-grey",
  "creator-violet",
  "aes-peach",
  "game-neon-purple",
  "min-mono",
  "fun-sunny",
  "pro-navy",
  "creator-popout",
  "aes-dusk",
  "game-cyber-cyan",
  "min-thin-line",
  "fun-sticker",
];

export function TemplatesShowcase() {
  const [cat, setCat] = useState<TemplateCategory | "All">("All");
  const list = cat === "All" ? FEATURED.map((id) => TEMPLATES.find((t) => t.id === id)!) : TEMPLATES.filter((t) => t.category === cat).slice(0, 12);
  return (
    <section id="templates" className="scroll-mt-20 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[28px] font-bold tracking-tight text-ink sm:text-[32px]">Popular Templates</h2>
            <p className="mt-1 text-muted">Every template is fully editable. Click one to start with it.</p>
          </div>
          <Link href="/editor?tool=templates" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            Explore all {TEMPLATES.length} templates <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Template categories">
          {(["All", ...TEMPLATE_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={cat === c}
              onClick={() => setCat(c)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${cat === c ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand-2/50"}`}
            >
              {c}
            </button>
          ))}
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {list.map((t) => (
            <li key={t.id}>
              <Link href={`/editor?template=${t.id}`} className="group block rounded-2xl focus-visible:outline-offset-4">
                <div className="rounded-2xl bg-surface p-3 transition group-hover:bg-brand-50 group-hover:shadow-[var(--shadow-soft)]">
                  <CompositionPreview template={t} size={180} alt={`${t.name} template preview`} className="transition duration-300 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-2.5 text-center text-sm font-semibold text-ink">{t.name}</p>
                <p className="text-center text-xs text-muted">{t.category}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
