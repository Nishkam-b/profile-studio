import Link from "next/link";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <span className={`inline-grid place-items-center rounded-[10px] bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white shadow-[0_4px_12px_-4px_rgba(109,40,217,0.6)] ${className}`}>
      <svg viewBox="0 0 24 24" className="size-[58%]" fill="currentColor" aria-hidden>
        <circle cx="12" cy="8.2" r="4.2" />
        <path d="M3.8 20.2c.9-4 4.3-6.4 8.2-6.4s7.3 2.4 8.2 6.4c.1.5-.3.8-.7.8H4.5c-.4 0-.8-.3-.7-.8Z" />
      </svg>
    </span>
  );
}

export function Logo({ href = "/", showBy = true, compact = false }: { href?: string; showBy?: boolean; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-lg" aria-label="Profile Studio by Nishtek – home">
      <LogoMark className={compact ? "size-7" : "size-8"} />
      <span className={`font-bold tracking-tight text-ink ${compact ? "text-[15px]" : "text-[17px]"}`}>Profile Studio</span>
      {showBy && <span className="hidden text-xs font-medium text-muted sm:inline">by Nishtek</span>}
    </Link>
  );
}
