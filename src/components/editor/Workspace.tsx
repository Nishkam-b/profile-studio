"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  BookmarkPlus,
  Check,
  ChevronDown,
  Circle,
  Download,
  Image as ImageIcon,
  ImageUp,
  LayoutTemplate,
  MonitorSmartphone,
  MoreHorizontal,
  Redo2,
  RotateCcw,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/site/Logo";
import { brandKit } from "@/lib/brandkit";
import { ACCEPT_ATTR, UploadError } from "@/lib/editor/assets";
import { useEditor, type ToolId } from "@/lib/editor/store";
import type { PlatformId } from "@/lib/platforms";
import { SITE } from "@/lib/site";
import { openPhoto } from "./actions";
import { CanvasStage } from "./CanvasStage";
import { ExportDialog } from "./ExportDialog";
import { useExportPrefs } from "./exportPrefs";
import { AdjustPanel, FiltersPanel } from "./panels/AdjustPanels";
import { BackgroundPanel } from "./panels/BackgroundPanel";
import { BordersPanel } from "./panels/BordersPanel";
import { BrandKitPanel } from "./panels/BrandKitPanel";
import { PreviewPanel } from "./panels/PreviewPanel";
import { ShapesPanel } from "./panels/ShapesPanel";
import { TemplatesPanel } from "./panels/TemplatesPanel";

const TOOLS: { id: ToolId; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { id: "background", label: "Background", icon: ImageIcon },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "borders", label: "Borders", icon: Circle },
  { id: "shapes", label: "Shapes", icon: Shapes },
  { id: "adjust", label: "Adjust", icon: SlidersHorizontal },
  { id: "filters", label: "Filters", icon: Sparkles },
  { id: "brand", label: "Brand Kit", icon: Bookmark },
  { id: "preview", label: "Preview", icon: MonitorSmartphone },
];
const TOOL_TITLES: Record<ToolId, string> = {
  background: "Background",
  templates: "Templates",
  borders: "Borders & effects",
  shapes: "Shape & position",
  adjust: "Adjustments",
  filters: "Filters",
  brand: "Brand Kit",
  preview: "Platform preview",
};

function useIsDesktop() {
  const [d, setD] = useState(true);
  useEffect(() => {
    const m = window.matchMedia("(min-width: 1024px)");
    const on = () => setD(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return d;
}

function ToolPanel({ tool, platform }: { tool: ToolId; platform?: PlatformId }) {
  switch (tool) {
    case "background":
      return <BackgroundPanel />;
    case "templates":
      return <TemplatesPanel />;
    case "borders":
      return <BordersPanel />;
    case "shapes":
      return <ShapesPanel />;
    case "adjust":
      return <AdjustPanel />;
    case "filters":
      return <FiltersPanel />;
    case "brand":
      return <BrandKitPanel />;
    case "preview":
      return <PreviewPanel initial={platform} />;
  }
}

export function Workspace({ onClearSession, platform }: { onClearSession: () => void; platform?: PlatformId }) {
  const isDesktop = useIsDesktop();
  const tool = useEditor((s) => s.tool);
  const setTool = useEditor((s) => s.setTool);
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const { undo, redo, reset } = useEditor.getState();
  const openExport = () => useExportPrefs.getState().set({ open: true });
  const [sheetOpen, setSheetOpen] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [savePop, setSavePop] = useState(false);
  const [styleName, setStyleName] = useState("");
  const replaceRef = useRef<HTMLInputElement>(null);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2200);
  };

  const doReset = () => {
    if (confirm("Reset everything? This restores your original photo and clears all edits (you can still undo).")) reset();
    setMenu(false);
  };
  const saveStyle = () => {
    brandKit.addStyle(styleName, useEditor.getState().doc);
    setStyleName("");
    setSavePop(false);
    notify("Style saved to your Brand Kit");
  };
  const onReplace = async (f?: File) => {
    if (!f) return;
    try {
      await openPhoto(f, { keepStyle: true });
      notify("Photo replaced – your style was kept");
    } catch (e) {
      notify(e instanceof UploadError ? e.message : "Couldn't open that image");
    }
  };

  const menuItems = (
    <div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-white py-1 shadow-xl" role="menu">
      <button role="menuitem" onClick={() => (replaceRef.current?.click(), setMenu(false))} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm hover:bg-surface">
        <ImageUp className="size-4 text-muted" /> Replace photo
      </button>
      {!isDesktop && (
        <>
          <button role="menuitem" onClick={doReset} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm hover:bg-surface">
            <RotateCcw className="size-4 text-muted" /> Reset all edits
          </button>
          <button role="menuitem" onClick={() => (setSavePop(true), setMenu(false))} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm hover:bg-surface">
            <BookmarkPlus className="size-4 text-muted" /> Save style
          </button>
        </>
      )}
      <button
        role="menuitem"
        onClick={() => {
          setMenu(false);
          if (confirm("Delete this photo and project from this browser now?")) onClearSession();
        }}
        className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm text-red-600 hover:bg-red-50"
      >
        <Trash2 className="size-4" /> Clear session & delete photo
      </button>
    </div>
  );

  const savePopover = savePop && (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveStyle();
      }}
      className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-line bg-white p-3 shadow-xl"
    >
      <p className="text-sm font-semibold">Save style to Brand Kit</p>
      <p className="mt-0.5 text-xs text-muted">Background, border, shape, effects and filters.</p>
      <input autoFocus value={styleName} onChange={(e) => setStyleName(e.target.value)} placeholder="e.g. LinkedIn violet" maxLength={40} className="mt-2.5 w-full rounded-lg border border-line px-3 py-2 text-sm focus:border-brand-2 focus:outline-none" aria-label="Style name" />
      <div className="mt-2.5 flex justify-end gap-2">
        <button type="button" onClick={() => setSavePop(false)} className="rounded-lg px-3 py-1.5 text-sm text-muted hover:bg-surface">
          Cancel
        </button>
        <button className="rounded-lg bg-brand px-3 py-1.5 text-sm font-semibold text-white">Save</button>
      </div>
    </form>
  );

  const hiddenReplace = <input ref={replaceRef} type="file" accept={ACCEPT_ATTR} className="sr-only" tabIndex={-1} onChange={(e) => onReplace(e.target.files?.[0])} />;

  const toastEl = toast && (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex justify-center px-4" role="status" aria-live="polite">
      <div className="flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm text-white shadow-xl">
        <Check className="size-4 text-green-400" /> {toast}
      </div>
    </div>
  );

  if (isDesktop) {
    return (
      <div className="flex h-dvh flex-col overflow-hidden bg-white">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-4">
          <Logo compact />
          <span className="mx-3 h-6 w-px bg-line" />
          <TopIcon label="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
            <Undo2 className="size-[18px]" />
          </TopIcon>
          <TopIcon label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!canRedo}>
            <Redo2 className="size-[18px]" />
          </TopIcon>
          <button onClick={doReset} className="ml-1 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink hover:bg-surface">
            <RotateCcw className="size-4" /> Reset
          </button>
          <div className="flex-1" />
          <div className="relative">
            <TopIcon label="More" onClick={() => (setMenu((m) => !m), setSavePop(false))}>
              <MoreHorizontal className="size-5" />
            </TopIcon>
            {menu && menuItems}
          </div>
          <div className="relative">
            <button onClick={() => (setSavePop((s) => !s), setMenu(false))} className="flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-sm font-semibold text-ink hover:border-brand-2/50">
              <BookmarkPlus className="size-4" /> Save Style
            </button>
            {savePopover}
          </div>
          <button onClick={openExport} className="flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_16px_-8px_rgba(109,40,217,0.9)] hover:bg-[#5B21B6]">
            <Download className="size-4" /> Download <ChevronDown className="size-3.5 opacity-80" />
          </button>
        </header>
        <div className="flex min-h-0 flex-1">
          <nav className="flex w-[188px] shrink-0 flex-col gap-0.5 border-r border-line p-2.5" aria-label="Editing tools">
            {TOOLS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTool(id)}
                aria-current={tool === id ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${tool === id ? "bg-brand-50 text-brand" : "text-ink/80 hover:bg-surface hover:text-ink"}`}
              >
                <Icon className="size-[18px]" strokeWidth={1.9} /> {label}
              </button>
            ))}
          </nav>
          <CanvasStage />
          <aside className={`${tool === "preview" ? "w-[440px]" : "w-[340px]"} shrink-0 overflow-y-auto border-l border-line transition-[width] duration-200`} aria-label={`${TOOL_TITLES[tool]} settings`}>
            <h2 className="sticky top-0 z-10 border-b border-line bg-white/95 px-4 py-3.5 text-[15px] font-semibold backdrop-blur">{TOOL_TITLES[tool]}</h2>
            <ToolPanel tool={tool} platform={platform} />
          </aside>
        </div>
        {hiddenReplace}
        <ExportDialog />
        {toastEl}
      </div>
    );
  }

  // ── Mobile: full-screen canvas, compact top bar, bottom toolbar, scrollable sheet
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-white">
      <header className="flex h-12 shrink-0 items-center gap-1 border-b border-line px-2">
        <Link href="/" aria-label="Profile Studio home" className="px-1.5">
          <LogoMark className="size-7" />
        </Link>
        <TopIcon label="Undo" onClick={undo} disabled={!canUndo}>
          <Undo2 className="size-5" />
        </TopIcon>
        <TopIcon label="Redo" onClick={redo} disabled={!canRedo}>
          <Redo2 className="size-5" />
        </TopIcon>
        <div className="flex-1" />
        <div className="relative">
          <TopIcon label="More options" onClick={() => setMenu((m) => !m)}>
            <MoreHorizontal className="size-5" />
          </TopIcon>
          {menu && menuItems}
          {savePopover}
        </div>
        <button onClick={openExport} className="flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-sm font-semibold text-white">
          <Download className="size-4" /> Download
        </button>
      </header>
      <CanvasStage compact />
      {sheetOpen && (
        <section className="relative max-h-[46dvh] shrink-0 overflow-y-auto rounded-t-2xl border-t border-line bg-white shadow-[0_-12px_30px_-20px_rgba(23,21,37,0.35)]" aria-label={`${TOOL_TITLES[tool]} settings`}>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/95 px-4 py-2.5 backdrop-blur">
            <h2 className="text-[15px] font-semibold">{TOOL_TITLES[tool]}</h2>
            <button onClick={() => setSheetOpen(false)} className="grid size-8 place-items-center rounded-lg text-muted" aria-label="Close settings">
              <X className="size-5" />
            </button>
          </div>
          <ToolPanel tool={tool} platform={platform} />
          <p className="px-4 pb-4 text-center text-[11px] text-muted">
            Vibecoded by{" "}
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
              {SITE.instagramHandle}
            </a>
          </p>
        </section>
      )}
      <nav className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-t border-line bg-white px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5" aria-label="Editing tools">
        {TOOLS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => {
              if (tool === id) setSheetOpen((o) => !o);
              else {
                setTool(id);
                setSheetOpen(true);
              }
            }}
            aria-current={tool === id ? "page" : undefined}
            className={`flex min-w-[68px] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-medium ${tool === id && sheetOpen ? "bg-brand-50 text-brand" : "text-ink/75"}`}
          >
            <Icon className="size-[22px]" strokeWidth={1.8} />
            {label}
          </button>
        ))}
      </nav>
      {hiddenReplace}
      <ExportDialog />
      {toastEl}
    </div>
  );
}

function TopIcon({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} className="grid size-9 place-items-center rounded-lg text-ink transition hover:bg-surface disabled:opacity-35 disabled:hover:bg-transparent">
      {children}
    </button>
  );
}

