import type { Platform } from "@/lib/platforms";

/** Neutral lettermark badge (not the platforms' official logos). */
export function PlatformBadge({ p, size = 44 }: { p: Platform; size?: number }) {
  return (
    <span
      className="inline-grid place-items-center rounded-[12px] font-bold text-white"
      style={{ width: size, height: size, background: p.color, fontSize: size * (p.mark.length > 1 ? 0.36 : 0.46) }}
      aria-hidden
    >
      {p.mark}
    </span>
  );
}
