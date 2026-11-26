"use client";
import { useEffect, useId, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";

export function PanelSection({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-b border-line px-4 py-4 last:border-b-0">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-semibold text-ink">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  defaultValue,
  unit = "",
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  defaultValue?: number;
  unit?: string;
  format?: (v: number) => string;
}) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="py-1.5">
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] text-ink/80">
          {label}
        </label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            aria-label={`${label} value`}
            value={Number.isInteger(step) ? Math.round(value) : Number(value.toFixed(2))}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (!Number.isNaN(v)) onChange(Math.min(max, Math.max(min, v)));
            }}
            className="w-14 rounded-md border border-transparent bg-surface px-1.5 py-0.5 text-right text-xs tabular-nums text-ink hover:border-line focus:border-brand-2 focus:outline-none"
          />
          {format ? <span className="sr-only">{format(value)}</span> : unit ? <span className="text-xs text-muted">{unit}</span> : null}
          {defaultValue !== undefined && (
            <button
              type="button"
              onClick={() => onChange(defaultValue)}
              disabled={value === defaultValue}
              className="grid size-6 place-items-center rounded-md text-muted hover:bg-surface hover:text-ink disabled:opacity-30"
              aria-label={`Reset ${label}`}
              title="Reset"
            >
              <RotateCcw className="size-3.5" />
            </button>
          )}
        </div>
      </div>
      <input
        id={id}
        type="range"
        className="ps-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--fill" as string]: `${fill}%` }}
      />
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  size = "md",
}: {
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (v: T) => void;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-xl border border-line bg-surface p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          title={o.title}
          onClick={() => onChange(o.value)}
          className={`flex flex-1 items-center justify-center gap-1 rounded-lg font-medium transition ${size === "sm" ? "px-2 py-1 text-xs" : "px-2.5 py-1.5 text-[13px]"} ${
            value === o.value ? "bg-white text-brand shadow-sm ring-1 ring-brand-2/30" : "text-ink/70 hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
export function normalizeHex(v: string) {
  const m = v.trim().match(HEX_RE);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return `#${h.toUpperCase()}`;
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <label className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-line shadow-sm" style={{ background: value }} title={`${label}: pick colour`}>
        <input type="color" value={normalizeHex(value) ?? "#000000"} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 size-full cursor-pointer opacity-0" aria-label={`${label} colour picker`} />
      </label>
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block text-[11px] text-muted">
          {label}
        </label>
        <input
          id={id}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const h = normalizeHex(e.target.value);
            if (h) onChange(h);
          }}
          onBlur={() => setText(value)}
          spellCheck={false}
          className="w-full rounded-md bg-transparent font-mono text-[13px] uppercase text-ink focus:outline-none"
          aria-label={`${label} hex value`}
        />
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 py-1.5">
      <span>
        <span className="block text-[13px] text-ink">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition ${checked ? "bg-brand" : "bg-[#D9D6E3]"}`}
      >
        <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${checked ? "left-[18px]" : "left-0.5"}`} />
      </button>
    </label>
  );
}

export function Chip({ active, onClick, children, title }: { active?: boolean; onClick: () => void; children: ReactNode; title?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${active ? "border-brand bg-brand-50 text-brand" : "border-line bg-white text-ink hover:border-brand-2/50"}`}
    >
      {children}
    </button>
  );
}
