"use client";
// Editor entry: restores a temporary on-device project or the photo handed over from
// the homepage, applies URL presets (?template, ?tool, ?platform, ?shape, ?action),
// and wires keyboard shortcuts, clipboard paste and autosave.
import { useCallback, useEffect, useRef, useState } from "react";
import { loadSampleAssets, UploadError } from "@/lib/editor/assets";
import { cloneDoc, DEFAULT_DOC } from "@/lib/editor/defaults";
import { fitSubjectToPhoto } from "@/lib/editor/render";
import { useEditor, type ToolId } from "@/lib/editor/store";
import { docFromTemplate, getTemplate } from "@/lib/editor/templates";
import type { Doc, ShapeId } from "@/lib/editor/types";
import { clearProject, loadProject, saveProject, takePendingUpload } from "@/lib/persist";
import { getPlatform, type PlatformId } from "@/lib/platforms";
import { BASE_PATH } from "@/lib/site";
import { openPhoto, runBackgroundRemoval } from "./actions";
import { UploadScreen } from "./UploadScreen";
import { Workspace } from "./Workspace";

type Params = { template?: string; tool?: ToolId; platform?: PlatformId; shape?: ShapeId; action?: string; from?: string; sample?: string };

const TOOLS: ToolId[] = ["background", "templates", "borders", "shapes", "adjust", "filters", "brand", "preview"];

function readParams(): Params {
  const q = new URLSearchParams(window.location.search);
  const tool = q.get("tool") as ToolId | null;
  const shape = q.get("shape") as ShapeId | null;
  return {
    template: q.get("template") ?? undefined,
    tool: tool && TOOLS.includes(tool) ? tool : undefined,
    platform: getPlatform(q.get("platform"))?.id,
    shape: shape && ["circle", "square", "rounded", "hexagon"].includes(shape) ? shape : undefined,
    action: q.get("action") ?? undefined,
    from: q.get("from") ?? undefined,
    sample: q.get("sample") ?? undefined,
  };
}

/** The starting document implied by URL presets. */
function initialDoc(p: Params): Doc {
  const t = getTemplate(p.template);
  let d = t ? docFromTemplate(t, cloneDoc(DEFAULT_DOC)) : cloneDoc(DEFAULT_DOC);
  if (p.shape) d = { ...d, shape: p.shape };
  if (p.action === "remove-bg") d = { ...d, removeBg: true, background: { type: "none" } };
  return d;
}

export function EditorApp() {
  const assets = useEditor((s) => s.assets);
  const [phase, setPhase] = useState<"boot" | "upload" | "edit">("boot");
  const [progress, setProgress] = useState<{ p: number; label: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const params = useRef<Params>({});

  const start = useCallback(async (file: Blob & { name?: string }) => {
    setError(null);
    try {
      await openPhoto(file, { initialDoc: initialDoc(params.current), onProgress: (p, label) => setProgress({ p, label }) });
      const p = params.current;
      const s = useEditor.getState();
      if (p.tool) s.setTool(p.tool);
      else if (p.template) s.setTool("templates");
      setPhase("edit");
      // Clean the URL so a refresh restores the project rather than re-applying presets.
      window.history.replaceState(null, "", `${BASE_PATH}/editor`);
    } catch (e) {
      setError(e instanceof UploadError ? e.message : "Something went wrong opening that image. Please try another photo.");
      setPhase("upload");
    } finally {
      setProgress(null);
    }
  }, []);

  const startSample = useCallback(async () => {
    setError(null);
    setProgress({ p: 0.3, label: "Loading sample photo" });
    try {
      const a = await loadSampleAssets();
      const d = initialDoc(params.current);
      useEditor.getState().loadProject(fitSubjectToPhoto(d, a.photo.width, a.photo.height), a, "sample-portrait");
      useEditor.getState().setTool(params.current.tool ?? (params.current.template ? "templates" : "background"));
      setPhase("edit");
      window.history.replaceState(null, "", `${BASE_PATH}/editor`);
    } catch {
      setError("Couldn't load the sample photo. Check your connection.");
    } finally {
      setProgress(null);
    }
  }, []);

  // Boot
  useEffect(() => {
    let alive = true;
    (async () => {
      const p = readParams();
      params.current = p;
      if (p.from === "upload") {
        const pending = await takePendingUpload();
        if (pending && alive) return start(pending.file instanceof File ? pending.file : new File([pending.file], pending.name, { type: pending.file.type }));
      }
      if (p.sample) return startSample();
      const saved = await loadProject();
      if (!alive) return;
      if (saved && !p.template && !p.action && !p.shape) {
        useEditor.getState().loadProject(saved.doc, saved.assets, saved.fileName);
        if (p.tool) useEditor.getState().setTool(p.tool);
        setPhase("edit");
        window.history.replaceState(null, "", `${BASE_PATH}/editor`);
        return;
      }
      if (saved && (p.template || p.shape || p.action)) {
        // Apply the requested preset on top of the restored photo.
        const d = initialDoc(p);
        useEditor.getState().loadProject(fitSubjectToPhoto({ ...d, adjustments: saved.doc.adjustments }, saved.assets.photo.width, saved.assets.photo.height), saved.assets, saved.fileName);
        useEditor.getState().setTool(p.tool ?? (p.template ? "templates" : "background"));
        if (d.removeBg && !saved.assets.mask) void runBackgroundRemoval();
        setPhase("edit");
        window.history.replaceState(null, "", `${BASE_PATH}/editor`);
        return;
      }
      setPhase("upload");
    })().catch(() => alive && setPhase("upload"));
    return () => {
      alive = false;
    };
  }, [start, startSample]);

  // Paste an image from the clipboard (upload screen or replace while editing)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (!file) return;
      e.preventDefault();
      const named = new File([file], file.name || "pasted-image.png", { type: file.type });
      if (phase === "edit") void openPhoto(named, { keepStyle: true }).catch(() => {});
      else void start(named);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [phase, start]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable=true]")) return;
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        useEditor.getState().undo();
      } else if ((k === "z" && e.shiftKey) || k === "y") {
        e.preventDefault();
        useEditor.getState().redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Autosave (on-device only, expires after 24h)
  useEffect(() => {
    if (phase !== "edit") return;
    let t: ReturnType<typeof setTimeout> | null = null;
    const unsub = useEditor.subscribe((s, prev) => {
      if (s.doc === prev.doc && s.assets === prev.assets) return;
      if (t) clearTimeout(t);
      t = setTimeout(() => {
        const cur = useEditor.getState();
        if (cur.assets) void saveProject(cur.doc, cur.assets, cur.fileName);
      }, 900);
    });
    const cur = useEditor.getState();
    if (cur.assets) void saveProject(cur.doc, cur.assets, cur.fileName);
    return () => {
      unsub();
      if (t) clearTimeout(t);
    };
  }, [phase]);

  const clearSession = async () => {
    await clearProject();
    useEditor.setState({ assets: null, doc: cloneDoc(DEFAULT_DOC), past: [], future: [], removal: { status: "idle" }, fileName: "photo" });
    setPhase("upload");
  };

  if (phase === "boot") {
    return (
      <div className="grid min-h-dvh place-items-center bg-surface" role="status">
        <div className="size-8 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand" />
        <span className="sr-only">Loading editor…</span>
      </div>
    );
  }
  if (phase === "upload" || !assets) {
    return <UploadScreen onFile={(f) => start(f)} onSample={startSample} progress={progress} error={error} templateName={getTemplate(params.current.template)?.name} />;
  }
  return <Workspace onClearSession={clearSession} platform={params.current.platform} />;
}
