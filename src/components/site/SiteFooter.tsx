import Link from "next/link";
import { SITE } from "@/lib/site";
import { Logo } from "./Logo";

const TOOLS = [
  { href: "/linkedin-profile-picture", label: "LinkedIn profile picture" },
  { href: "/instagram-profile-picture", label: "Instagram profile picture" },
  { href: "/professional-profile-picture", label: "Professional headshot" },
  { href: "/discord-profile-picture", label: "Discord avatar" },
  { href: "/gaming-avatar-maker", label: "Gaming avatar maker" },
  { href: "/circle-crop", label: "Circle crop" },
  { href: "/remove-background", label: "Remove background" },
];

const COMPANY = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">A free tool by Nishtek. {SITE.tagline}</p>
          <a
            href={SITE.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-ink hover:border-brand-2/50"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            Instagram
          </a>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink">Tools</h2>
          <ul className="mt-3 space-y-2">
            {TOOLS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-muted hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink">Profile Studio</h2>
          <ul className="mt-3 space-y-2">
            {COMPANY.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-muted hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/editor" className="text-sm text-muted hover:text-ink">
                Open the editor
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-sm text-muted sm:flex-row sm:px-6">
          <p>Made with care by Nishtek. © {new Date().getFullYear()}</p>
          <p>
            Vibecoded by{" "}
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
              {SITE.instagramHandle}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
