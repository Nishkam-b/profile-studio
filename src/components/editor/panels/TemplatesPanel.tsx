"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { CompositionPreview } from "@/components/shared/CompositionPreview";
import { useEditor } from "@/lib/editor/store";
import { TEMPLATE_CATEGORIES, TEMPLATES, type TemplateCategory } from "@/lib/editor/templates";
import { runBackgroundRemoval } from "../actions";
import { Chip } from "../ui";

export function TemplatesPanel() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<TemplateCategory | "All">("All");
  const assets = useEditor((s) => s.assets);
  const templateId = useEditor((s) => s.doc.templateId);
  const applyTemplate = useEditor((s) => s.applyTemplate);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return TEMPLATES.filter((t) => (cat === "All" || t.category === cat) && (!needle || `${t.name} ${t.category} ${t.tags.join(" ")}`.toLowerCase().includes(needle)));
  }, [q, cat]);

  // Thumbnails show the user's own photo once it has been cut out; the sample otherwise.
  const thumbAssets = assets?.mask ? assets : undefined;

  return (
    <div className="p-4">
      <label className="relative block">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search templates"
          className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm placeholder:text-muted focus:border-brand-2 focus:outline-none"
          aria-label="Search templates"
        />
      </label>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4">
        {(["All", ...TEMPLATE_CATEGORIES] as const).map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
            {c}
          </Chip>
        ))}
      </div>
      {!assets?.mask && <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand">Templates remove your background automatically. Previews use a sample until yours is ready.</p>}
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
        {list.map((t) => (
          <li key={t.id}>
            <button
              onClick={() => {
                applyTemplate(t);
                if (!useEditor.getState().assets?.mask) void runBackgroundRemoval();
              }}
              className={`w-full rounded-xl p-2 text-left transition ${templateId === t.id ? "bg-brand-50 ring-2 ring-brand" : "bg-surface hover:bg-brand-50"}`}
              aria-pressed={templateId === t.id}
            >
              <CompositionPreview template={t} assets={thumbAssets} size={130} alt={`${t.name} template`} />
              <span className="mt-1.5 block truncate text-xs font-semibold text-ink">{t.name}</span>
              <span className="block text-[11px] text-muted">{t.category}</span>
            </button>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="py-8 text-center text-sm text-muted">No templates match “{q}”.</p>}
    </div>
  );
}
