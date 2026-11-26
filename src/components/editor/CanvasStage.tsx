"use client";
// The live editing canvas: renders the composition, handles drag-to-reposition,
// wheel/pinch zoom of the subject, view zoom, fit-to-screen and hand-tool panning.
import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Hand, Loader2, Maximize, Minus, Move, Plus } from "lucide-react";
import { prepareInput } from "@/lib/editor/pipeline";
import { computeLayout, renderComposition } from "@/lib/editor/render";
import { useEditor } from "@/lib/editor/store";
import { SITE } from "@/lib/site";

const PREVIEW_LEVELS = [800, 1200, 1600];

export function CanvasStage({ compact = false }: { compact?: boolean }) {
  const doc = useEditor((s) => s.doc);
  const assets = useEditor((s) => s.assets);
  const removal = useEditor((s) => s.removal);
  const update = useEditor((s) => s.update);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [avail, setAvail] = useState({ w: 600, h: 600 });
  const [zoom, setZoom] = useState(1);
  const [hand, setHand] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Available area → fit size
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAvail({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setAvail({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const pad = compact ? 20 : 56;
  const ar = doc.aspect.w / doc.aspect.h;
  const fitW = Math.max(120, Math.min(avail.w - pad * 2, (avail.h - pad * 2 - (compact ? 44 : 40)) * ar));
  const cssW = Math.round(fitW * zoom);
  const cssH = Math.round(cssW / ar);

  // Render
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.min(2400, Math.round(cssW * dpr));
    const H = Math.round(W / ar);
    if (c.width !== W) c.width = W;
    if (c.height !== H) c.height = H;
    const id = requestAnimationFrame(() => {
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const level = PREVIEW_LEVELS.find((l) => l >= Math.max(W, H) * 0.9) ?? 1600;
      const d = showOriginal ? { ...doc, removeBg: false, adjustments: { ...doc.adjustments, brightness: 0, contrast: 0, saturation: 0, exposure: 0, temperature: 0, sharpness: 0, blur: 0, opacity: 100 }, filter: "none" as const } : doc;
      renderComposition(ctx, W, H, prepareInput(d, assets, level));
    });
    return () => cancelAnimationFrame(id);
  }, [doc, assets, cssW, ar, showOriginal]);

  // Drag to reposition / pinch to scale
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ x: number; y: number; sx: number; sy: number; scale: number; dist: number; scrollL: number; scrollT: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    start.current = {
      x: e.clientX,
      y: e.clientY,
      sx: doc.subject.x,
      sy: doc.subject.y,
      scale: doc.subject.scale,
      dist,
      scrollL: wrapRef.current?.scrollLeft ?? 0,
      scrollT: wrapRef.current?.scrollTop ?? 0,
    };
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !start.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const s = start.current;
    if (pts.length > 1 && s.dist > 0) {
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      update({ subject: { scale: clamp(s.scale * (d / s.dist), 0.3, 4) } }, "subject-scale");
      return;
    }
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (hand) {
      if (wrapRef.current) {
        wrapRef.current.scrollLeft = s.scrollL - dx;
        wrapRef.current.scrollTop = s.scrollT - dy;
      }
      return;
    }
    const L = computeLayout(doc, cssW, cssH);
    update({ subject: { x: clamp(s.sx + dx / L.bw, -1.5, 1.5), y: clamp(s.sy + dy / L.bh, -1.5, 1.5) } }, "subject-move");
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      start.current = null;
      setDragging(false);
    } else start.current = null;
  };

  // Wheel: subject zoom (ctrl/⌘ + wheel: view zoom)
  const onWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const s = useEditor.getState();
      if (e.ctrlKey || e.metaKey) {
        setZoom((z) => clamp(z * (e.deltaY > 0 ? 0.9 : 1.1), 0.25, 4));
      } else {
        s.update({ subject: { scale: clamp(s.doc.subject.scale * (e.deltaY > 0 ? 0.96 : 1.04), 0.3, 4) } }, "subject-scale");
      }
    },
    [],
  );
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.addEventListener("wheel", onWheel, { passive: false });
    return () => c.removeEventListener("wheel", onWheel);
  }, [onWheel]);

  const busy = removal.status === "loading-model" || removal.status === "processing";

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-[#F3F2F8]">
      <div ref={wrapRef} className="relative min-h-0 flex-1 overflow-auto">
        <div className="flex min-h-full min-w-full items-center justify-center" style={{ padding: pad, paddingBottom: pad + (compact ? 44 : 0), width: Math.max(avail.w, cssW + pad * 2), height: Math.max(avail.h, cssH + pad * 2 + (compact ? 44 : 0)) }}>
          <div className="checkerboard relative shrink-0 rounded-[6px] shadow-[0_10px_40px_-18px_rgba(23,21,37,0.35)]" style={{ width: cssW, height: cssH }}>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label="Profile picture preview. Drag to reposition, scroll or pinch to zoom."
              className={`block size-full touch-none ${hand ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-move"}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
            {busy && (
              <div className="absolute inset-x-4 bottom-4 rounded-xl bg-white/95 p-3 shadow-lg backdrop-blur" role="status" aria-live="polite">
                <div className="flex items-center gap-2 text-[13px] font-medium text-ink">
                  <Loader2 className="size-4 animate-spin text-brand" />
                  {removal.message}
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100">
                  <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${Math.max(4, removal.progress * 100)}%` }} />
                </div>
              </div>
            )}
            {!assets && (
              <div className="absolute inset-0 grid place-items-center text-sm text-muted">
                <Loader2 className="size-6 animate-spin" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Zoom controls */}
      <div className={`pointer-events-none absolute inset-x-0 flex justify-center ${compact ? "bottom-2" : "bottom-4"}`}>
        <div className="pointer-events-auto flex items-center gap-0.5 rounded-xl border border-line bg-white p-1 shadow-[var(--shadow-soft)]">
          <IconBtn label="Zoom out" onClick={() => setZoom((z) => clamp(z / 1.2, 0.25, 4))}>
            <Minus className="size-4" />
          </IconBtn>
          <button className="w-14 rounded-lg py-1.5 text-xs font-semibold tabular-nums text-ink hover:bg-surface" onClick={() => setZoom(1)} title="Fit to screen">
            {Math.round(zoom * 100)}%
          </button>
          <IconBtn label="Zoom in" onClick={() => setZoom((z) => clamp(z * 1.2, 0.25, 4))}>
            <Plus className="size-4" />
          </IconBtn>
          <span className="mx-1 h-5 w-px bg-line" />
          <IconBtn label="Fit to screen" onClick={() => setZoom(1)}>
            <Maximize className="size-4" />
          </IconBtn>
          <IconBtn label={hand ? "Move subject" : "Hand tool (pan view)"} active={hand} onClick={() => setHand((h) => !h)}>
            {hand ? <Hand className="size-4" /> : <Move className="size-4" />}
          </IconBtn>
          <button
            className="grid size-8 place-items-center rounded-lg text-ink hover:bg-surface active:bg-brand-50 active:text-brand"
            onPointerDown={() => setShowOriginal(true)}
            onPointerUp={() => setShowOriginal(false)}
            onPointerLeave={() => setShowOriginal(false)}
            onKeyDown={(e) => e.key === " " && setShowOriginal(true)}
            onKeyUp={() => setShowOriginal(false)}
            aria-label="Hold to compare with original"
            title="Hold to compare with original"
          >
            <Eye className="size-4" />
          </button>
        </div>
      </div>

      {!compact && (
        <a
          href={SITE.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute left-4 top-3 hidden rounded-full bg-white/90 px-2.5 py-1 text-[11px] text-muted shadow-sm hover:text-ink lg:block"
        >
          Vibecoded by <span className="font-semibold text-brand">{SITE.instagramHandle}</span>
        </a>
      )}
    </div>
  );
}

function IconBtn({ label, onClick, children, active }: { label: string; onClick: () => void; children: React.ReactNode; active?: boolean }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className={`grid size-8 place-items-center rounded-lg transition ${active ? "bg-brand-50 text-brand" : "text-ink hover:bg-surface"}`}>
      {children}
    </button>
  );
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
