import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  CloudUpload,
  Download,
  Eraser,
  Frame,
  Layers,
  LayoutTemplate,
  MonitorSmartphone,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import { BeforeAfter } from "@/components/home/BeforeAfter";
import { Hero } from "@/components/home/Hero";
import { TemplatesShowcase } from "@/components/home/TemplatesShowcase";
import { PlatformBadge } from "@/components/site/PlatformBadge";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { UploadButton } from "@/components/site/UploadTrigger";
import { FAQ } from "@/lib/faq";
import { PLATFORMS } from "@/lib/platforms";
import { SITE } from "@/lib/site";

const STRIP = [
  { icon: Zap, title: "Background Removal", text: "On-device, in seconds" },
  { icon: Layers, title: "40+ Templates", text: "Professional to playful" },
  { icon: SlidersHorizontal, title: "Full Customization", text: "Backgrounds, borders, filters" },
  { icon: Download, title: "HD Export", text: "Up to 2048 × 2048" },
  { icon: ShieldCheck, title: "Privacy First", text: "Photos stay on your device" },
];

const FEATURES = [
  { icon: Eraser, title: "AI background removal", text: "An open-source matting model cuts you out cleanly – hair included – right in your browser." },
  { icon: Palette, title: "Beautiful backgrounds", text: "Solid colours, 2–3 colour gradients, patterns, blurred photo or your own image." },
  { icon: LayoutTemplate, title: "Professional templates", text: "40 editable styles across six categories. Apply one, then change anything." },
  { icon: Frame, title: "Creative borders", text: "Solid, gradient and double rings, inner or outer, with spacing, glow and shadow." },
  { icon: SlidersHorizontal, title: "Photo adjustments", text: "Brightness, contrast, exposure, temperature, sharpness and film-style filters." },
  { icon: MonitorSmartphone, title: "Platform previews", text: "See how it reads as a tiny circle on LinkedIn, Instagram, Discord and more." },
  { icon: Download, title: "HD exports", text: "PNG, JPG or WebP at 512, 1024, 2048 or a custom size. Transparent PNG supported." },
  { icon: ShieldCheck, title: "Private by design", text: "No signup, no uploads to our servers, no watermark. Clear your session any time." },
];

const STEPS = [
  { icon: CloudUpload, title: "Upload your photo", text: "Add a selfie or portrait – drag, paste or pick a file." },
  { icon: SlidersHorizontal, title: "Customize your style", text: "Choose a background, template, border and more." },
  { icon: Download, title: "Download", text: "Get your profile picture in high quality, for free." },
];

const PLATFORM_LINKS: Record<string, string> = {
  linkedin: "/linkedin-profile-picture",
  instagram: "/instagram-profile-picture",
  discord: "/discord-profile-picture",
};

export default function HomePage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE.name,
      url: SITE.url,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any (web browser)",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: SITE.description,
      creator: { "@type": "Organization", name: "Nishtek" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <SiteHeader />
      <main>
        <Hero />

        {/* Feature strip */}
        <section aria-label="Highlights" className="border-y border-line/80 bg-white">
          <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-y-6 px-4 py-7 sm:px-6 md:grid-cols-3 lg:grid-cols-5">
            {STRIP.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-3 lg:border-r lg:border-line lg:last:border-r-0 lg:[&:not(:first-child)]:pl-5">
                <Icon className="size-6 shrink-0 text-brand" strokeWidth={1.75} />
                <div>
                  <p className="text-sm font-semibold text-ink">{title}</p>
                  <p className="text-xs text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <TemplatesShowcase />

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-t border-line/70 py-16">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_2fr] lg:items-center">
            <div>
              <h2 className="text-[28px] font-bold tracking-tight text-ink sm:text-[32px]">How It Works</h2>
              <p className="mt-2 text-muted">Create a stunning profile picture in three simple steps.</p>
            </div>
            <ol className="grid gap-4 sm:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="relative rounded-2xl border border-line bg-white p-5 shadow-[var(--shadow-soft)]">
                  <Icon className="size-7 text-brand" strokeWidth={1.75} />
                  <p className="mt-4 flex items-center gap-2 font-semibold text-ink">
                    <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">{i + 1}</span>
                    {title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 bg-surface/70 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-xl">
              <h2 className="text-[28px] font-bold tracking-tight text-ink sm:text-[32px]">Everything you need. Nothing you don&apos;t.</h2>
              <p className="mt-2 text-muted">A focused studio built for one job: making you look great in a small circle.</p>
            </div>
            <ul className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <span className="grid size-10 place-items-center rounded-xl bg-white text-brand shadow-[var(--shadow-soft)]">
                    <Icon className="size-5" strokeWidth={1.9} />
                  </span>
                  <h3 className="mt-4 font-semibold text-ink">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Platforms */}
        <section className="py-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_2fr] lg:items-center">
            <div>
              <h2 className="text-[28px] font-bold tracking-tight text-ink sm:text-[32px]">Made for Every Platform</h2>
              <p className="mt-2 text-muted">Preview the circle crop and export at the right size for your favourite platforms.</p>
            </div>
            <ul className="grid grid-cols-4 gap-3 sm:grid-cols-8">
              {PLATFORMS.map((p) => (
                <li key={p.id}>
                  <Link
                    href={PLATFORM_LINKS[p.id] ?? `/editor?tool=preview&platform=${p.id}`}
                    className="flex flex-col items-center gap-2 rounded-2xl py-3 transition hover:bg-surface"
                  >
                    <PlatformBadge p={p} />
                    <span className="text-xs font-medium text-ink">{p.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Before / after */}
        <section id="examples" className="scroll-mt-20 border-t border-line/70 py-16">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
            <BeforeAfter />
            <div>
              <h2 className="text-[28px] font-bold tracking-tight text-ink sm:text-[36px]">Transform Your Photo in Seconds</h2>
              <ul className="mt-6 space-y-3.5">
                {["Remove messy backgrounds", "Add professional or creative styles", "Customize borders, shadows and effects", "Get high-quality, platform-ready results"].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[17px] text-ink">
                    <span className="grid size-6 place-items-center rounded-full bg-success/10 text-success">
                      <Check className="size-4" strokeWidth={3} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-muted">Drag the slider to compare. Both sides are rendered live by the editor from the same sample photo.</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 bg-surface/70 py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-center text-[28px] font-bold tracking-tight text-ink sm:text-[32px]">Frequently asked questions</h2>
            <div className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {FAQ.map((f) => (
                <details key={f.q} className="group">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-ink hover:bg-surface/60">
                    {f.q}
                    <ChevronDown className="size-5 shrink-0 text-muted transition group-open:rotate-180" />
                  </summary>
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 py-16 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-3xl bg-[linear-gradient(110deg,#5B21B6_0%,#7C3AED_55%,#A855F7_100%)] px-8 py-10 text-white sm:flex-row sm:items-center sm:px-12">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-[30px]">Ready to create your profile picture?</h2>
              <p className="mt-2 text-white/80">Free, private and ready in under a minute.</p>
            </div>
            <UploadButton className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-brand shadow-lg transition hover:bg-brand-50">
              Create Profile Picture <ArrowRight className="size-4" />
            </UploadButton>
          </div>
        </section>
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
