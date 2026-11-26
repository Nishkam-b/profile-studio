import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, ChevronDown, Sparkles } from "lucide-react";
import { CompositionPreview } from "@/components/shared/CompositionPreview";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { UploadDropzone } from "@/components/site/UploadTrigger";
import { getTemplate } from "@/lib/editor/templates";
import { getSeoPage, SEO_PAGES } from "@/lib/seoPages";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return SEO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getSeoPage(slug);
  if (!p) return {};
  return {
    title: { absolute: `${p.title} | Profile Studio` },
    description: p.description,
    alternates: { canonical: `${SITE.url}/${p.slug}` },
    openGraph: { title: p.title, description: p.description, url: `${SITE.url}/${p.slug}`, images: [`${SITE.url}/og.png`] },
    twitter: { title: p.title, description: p.description },
  };
}

export default async function SeoLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getSeoPage(slug);
  if (!p) notFound();
  const examples = p.exampleTemplates.map((id) => getTemplate(id)).filter((t) => t !== null);
  const editorHref = `/editor?${new URLSearchParams({ ...p.query, sample: "1" }).toString()}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: `${p.h1} – Profile Studio`,
      url: `${SITE.url}/${p.slug}`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any (web browser)",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: p.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: p.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Profile Studio", item: SITE.url },
        { "@type": "ListItem", position: 2, name: p.h1, item: `${SITE.url}/${p.slug}` },
      ],
    },
  ];

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-[radial-gradient(60%_60%_at_80%_20%,#F1EBFF_0%,rgba(255,255,255,0)_70%)]">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-10 sm:px-6 md:pt-14 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <nav aria-label="Breadcrumb" className="text-xs text-muted">
                <Link href="/" className="hover:text-ink">
                  Profile Studio
                </Link>{" "}
                / <span className="text-ink">{p.h1}</span>
              </nav>
              <h1 className="mt-4 text-[34px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[44px]">{p.h1}</h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/70">{p.intro}</p>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ink">
                {["Free", "No signup", "No watermark", "Private"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="size-4 text-success" strokeWidth={3} /> {t}
                  </li>
                ))}
              </ul>
              <Link href={editorHref} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
                <Sparkles className="size-4" /> Try it with a sample photo <ArrowRight className="size-4" />
              </Link>
            </div>
            <UploadDropzone query={p.query} title="Upload your photo to start" />
          </div>
        </section>

        <section className="border-t border-line/70 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Styles that work well</h2>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {examples.map((t) => (
                <li key={t.id}>
                  <Link href={`/editor?template=${t.id}`} className="group block">
                    <div className="rounded-2xl bg-surface p-3 transition group-hover:bg-brand-50">
                      <CompositionPreview template={t} size={220} alt={`${t.name} style example`} />
                    </div>
                    <p className="mt-2 text-center text-sm font-semibold text-ink">{t.name}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-surface/70 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold tracking-tight text-ink">{p.tipsTitle}</h2>
            <ol className="mt-6 grid gap-6 sm:grid-cols-3">
              {p.tips.map((t, i) => (
                <li key={t.title}>
                  <span className="grid size-7 place-items-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span>
                  <h3 className="mt-3 font-semibold text-ink">{t.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{t.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-14">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Questions</h2>
            <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line">
              {p.faq.map((f) => (
                <details key={f.q} className="group">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 font-semibold text-ink hover:bg-surface/60">
                    {f.q}
                    <ChevronDown className="size-5 shrink-0 text-muted transition group-open:rotate-180" />
                  </summary>
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-line/70 py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-lg font-semibold text-ink">More free tools</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {SEO_PAGES.filter((x) => x.slug !== p.slug).map((x) => (
                <li key={x.slug}>
                  <Link href={`/${x.slug}`} className="inline-block rounded-full border border-line px-4 py-2 text-sm text-ink hover:border-brand-2/50 hover:text-brand">
                    {x.h1}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/" className="inline-block rounded-full border border-line px-4 py-2 text-sm text-ink hover:border-brand-2/50 hover:text-brand">
                  Profile Studio home
                </Link>
              </li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
