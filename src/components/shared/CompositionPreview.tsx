"use client";
// Live, lazily rendered preview of a document (template thumbnails, platform mocks, homepage demos).
// Uses exactly the same renderer as the editor and exports.
import { useEffect, useRef, useState } from "react";
import { loadSampleAssets } from "@/lib/editor/assets";
import { normalizeDoc } from "@/lib/editor/defaults";
import { prepareInput } from "@/lib/editor/pipeline";
import { renderComposition } from "@/lib/editor/render";
import { docFromTemplate, type Template } from "@/lib/editor/templates";
import type { Assets, Doc } from "@/lib/editor/types";

type Props = {
  doc?: Doc;
  template?: Template;
  assets?: Assets | null; // defaults to the sample portrait
  size: number; // CSS px (square unless aspect given)
  className?: string;
  alt: string;
  eager?: boolean;
};

export function CompositionPreview({ doc, template, assets, size, className, alt, eager }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(!!eager);
  const [sample, setSample] = useState<Assets | null>(null);

  useEffect(() => {
    if (eager || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [eager]);

  useEffect(() => {
    if (!visible || assets !== undefined) return;
    let alive = true;
    loadSampleAssets()
      .then((a) => alive && setSample(a))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [visible, assets]);

  const src = assets === undefined ? sample : assets;
  const finalDoc = template ? docFromTemplate(template, normalizeDoc({})) : (doc ?? null);
  const key = JSON.stringify(finalDoc);

  useEffect(() => {
    const c = ref.current;
    if (!c || !visible || !finalDoc || !src) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(size * dpr);
    const H = Math.round(((size * finalDoc.aspect.h) / finalDoc.aspect.w) * dpr);
    c.width = W;
    c.height = H;
    const id = requestAnimationFrame(() => {
      const ctx = c.getContext("2d");
      if (!ctx) return;
      renderComposition(ctx, W, H, prepareInput(finalDoc, src, Math.max(256, Math.min(1400, W * 1.4))));
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, src, key, size]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={alt}
      className={className}
      style={{ width: "100%", height: "auto", aspectRatio: finalDoc ? `${finalDoc.aspect.w} / ${finalDoc.aspect.h}` : "1 / 1" }}
    />
  );
}
