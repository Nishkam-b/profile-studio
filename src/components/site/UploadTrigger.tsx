"use client";
// Opens the file picker on marketing pages, hands the file to the editor via IndexedDB
// (no network upload), then navigates into the editor workflow.
import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { ImageUp, Loader2 } from "lucide-react";
import { ACCEPT_ATTR, UploadError, validateFile } from "@/lib/editor/assets";
import { stashPendingUpload } from "@/lib/persist";

function editorUrl(query?: Record<string, string>) {
  const q = new URLSearchParams({ from: "upload", ...(query ?? {}) });
  return `/editor?${q.toString()}`;
}

export function useUploadHandoff(query?: Record<string, string>) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handle = async (file: File | undefined | null) => {
    if (!file) return;
    setError(null);
    try {
      validateFile(file);
      setBusy(true);
      await stashPendingUpload(file);
      router.push(editorUrl(query));
    } catch (e) {
      setBusy(false);
      setError(e instanceof UploadError ? e.message : "Could not open that file. Please try another image.");
    }
  };
  return { busy, error, handle };
}

export function UploadButton({
  children,
  className,
  query,
}: {
  children: ReactNode;
  className?: string;
  query?: Record<string, string>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { busy, error, handle } = useUploadHandoff(query);
  return (
    <span className="inline-flex flex-col">
      <button type="button" onClick={() => input.current?.click()} className={className} disabled={busy}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : null}
        {children}
      </button>
      <input ref={input} type="file" accept={ACCEPT_ATTR} className="sr-only" tabIndex={-1} onChange={(e) => handle(e.target.files?.[0])} />
      {error && (
        <span role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </span>
      )}
    </span>
  );
}

export function UploadDropzone({ query, title = "Upload your photo", hint = "JPG, PNG or WebP · up to 25 MB" }: { query?: Record<string, string>; title?: string; hint?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const { busy, error, handle } = useUploadHandoff(query);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        handle(e.dataTransfer.files?.[0]);
      }}
      className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${over ? "border-brand-2 bg-brand-50" : "border-line bg-white"}`}
    >
      <div className="mx-auto grid size-12 place-items-center rounded-xl bg-brand-50 text-brand">
        {busy ? <Loader2 className="size-6 animate-spin" /> : <ImageUp className="size-6" />}
      </div>
      <p className="mt-3 font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-muted">Drag and drop, or</p>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="mt-3 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B21B6]"
        disabled={busy}
      >
        Choose a photo
      </button>
      <p className="mt-3 text-xs text-muted">{hint}</p>
      <input ref={input} type="file" accept={ACCEPT_ATTR} className="sr-only" tabIndex={-1} onChange={(e) => handle(e.target.files?.[0])} />
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
