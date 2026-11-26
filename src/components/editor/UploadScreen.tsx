"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { AlertCircle, ArrowLeft, Clipboard, ImageUp, Loader2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { ACCEPT_ATTR } from "@/lib/editor/assets";
import { asset, SITE } from "@/lib/site";

export function UploadScreen({
  onFile,
  onSample,
  progress,
  error,
  templateName,
}: {
  onFile: (f: File) => void;
  onSample: () => void;
  progress: { p: number; label: string } | null;
  error: string | null;
  templateName?: string | null;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="flex h-14 items-center justify-between border-b border-line bg-white px-4">
        <Logo />
        <Link href="/" className="flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Home
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-xl">
          <h1 className="text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">Add a photo to get started</h1>
          {templateName && (
            <p className="mt-2 text-center text-sm text-muted">
              Template selected: <span className="font-semibold text-brand">{templateName}</span>
            </p>
          )}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) onFile(f);
            }}
            className={`mt-6 rounded-2xl border-2 border-dashed bg-white px-6 py-10 text-center transition ${over ? "border-brand-2 bg-brand-50" : "border-line"}`}
          >
            {progress ? (
              <div role="status" aria-live="polite">
                <Loader2 className="mx-auto size-8 animate-spin text-brand" />
                <p className="mt-3 font-medium text-ink">{progress.label}</p>
                <div className="mx-auto mt-3 h-1.5 max-w-xs overflow-hidden rounded-full bg-brand-100">
                  <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${Math.max(5, progress.p * 100)}%` }} />
                </div>
              </div>
            ) : (
              <>
                <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand">
                  <ImageUp className="size-7" />
                </div>
                <p className="mt-4 text-lg font-semibold text-ink">Drag & drop your photo here</p>
                <p className="mt-1 text-sm text-muted">or</p>
                <button onClick={() => input.current?.click()} className="mt-3 rounded-xl bg-brand px-6 py-3 text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(109,40,217,0.9)] hover:bg-[#5B21B6]">
                  Browse files
                </button>
                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
                  <Clipboard className="size-3.5" /> You can also paste an image (Ctrl/⌘ + V)
                </p>
                <p className="mt-1 text-xs text-muted">JPG, JPEG, PNG or WebP · up to 25 MB · at least 200 × 200 px</p>
              </>
            )}
            <input ref={input} type="file" accept={ACCEPT_ATTR} className="sr-only" tabIndex={-1} onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
          </div>
          {error && (
            <div className="mt-4 flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {error}
            </div>
          )}
          <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-white p-3">
            <button onClick={onSample} disabled={!!progress} className="flex items-center gap-3 rounded-xl text-left hover:opacity-90">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/samples/nishkam-700.webp")} alt="" className="size-14 rounded-xl object-cover" />
              <span>
                <span className="block text-sm font-semibold text-ink">Try with a sample photo</span>
                <span className="block text-xs text-muted">Explore the editor before using your own picture</span>
              </span>
            </button>
          </div>
          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
            <ShieldCheck className="size-4 text-success" /> Your photo stays on your device. No signup, no watermark.
          </p>
          <p className="mt-6 text-center text-[11px] text-muted">
            Vibecoded by{" "}
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
              {SITE.instagramHandle}
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
