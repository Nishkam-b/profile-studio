import { asset } from "@/lib/site";
import Link from "next/link";
import { ArrowRight, Check, PlayCircle, Sparkles } from "lucide-react";
import { UploadButton } from "@/components/site/UploadTrigger";

const MINI_STYLES = [
  { bg: "linear-gradient(140deg,#C4B5FD,#7C3AED)", label: "Creator" },
  { bg: "radial-gradient(circle,#F4F4F6,#B8BCC6)", label: "Professional" },
  { bg: "radial-gradient(circle,#FFE8D9,#F6B28E)", label: "Aesthetic" },
  { bg: "#FACC15", label: "Fun" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(60%_55%_at_75%_35%,#F1EBFF_0%,rgba(255,255,255,0)_70%)]" />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-10 sm:px-6 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pb-20">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand">
            <Sparkles className="size-3.5" /> Free Profile Picture Studio
          </span>
          <h1 className="mt-5 text-[40px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[54px]">
            Create Your Perfect <span className="text-gradient">Profile Picture.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/70">Turn any selfie into a professional, creative and platform-ready profile picture in seconds.</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium text-ink">
            {["Free Forever", "No Signup", "No Watermark"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded-full bg-success/10 text-success">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-start gap-3">
            <UploadButton className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(109,40,217,0.9)] transition hover:bg-[#5B21B6]">
              Create Profile Picture <ArrowRight className="size-4" />
            </UploadButton>
            <Link
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-xl border border-brand-2/40 bg-white px-6 py-3.5 text-[15px] font-semibold text-ink transition hover:border-brand-2 hover:bg-brand-50/50"
            >
              <PlayCircle className="size-5 text-brand" /> See How It Works
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-3">
            <div className="flex -space-x-2.5">
              {MINI_STYLES.map((s) => (
                <span key={s.label} title={s.label} className="relative size-10 overflow-hidden rounded-full ring-[3px] ring-white" style={{ background: s.bg }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset("/samples/nishkam-cutout-900.webp")} alt="" className="absolute left-[9%] top-[8%] w-[82%] max-w-none" loading="lazy" />
                </span>
              ))}
            </div>
            <p className="text-sm text-muted">40+ editable styles, from studio headshots to gaming avatars.</p>
          </div>
        </div>

        {/* Before → after demonstration (real output: sample cut out with the in-browser model) */}
        <div className="relative mx-auto w-full max-w-[480px]">
          <div className="relative ml-auto aspect-square w-[84%]">
            <div className="absolute inset-0 overflow-hidden rounded-full bg-[linear-gradient(140deg,#C4B5FD_0%,#7C3AED_55%,#5B21B6_100%)] shadow-[0_30px_60px_-25px_rgba(91,33,182,0.55)] ring-[10px] ring-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset("/samples/nishkam-cutout-900.webp")}
                alt="After: the same portrait with the background removed on a violet gradient"
                className="absolute left-[7%] top-[8%] w-[86%] max-w-none"
                fetchPriority="high"
              />
            </div>
            <span className="absolute bottom-[8%] right-[4%] rounded-full bg-brand px-4 py-1.5 text-sm font-semibold text-white shadow-lg ring-4 ring-white">After</span>
            <svg aria-hidden viewBox="0 0 60 60" className="absolute -right-2 -top-4 size-14 text-brand-2" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
              <path d="M14 30 20 6M28 34 46 14M32 46 56 40" />
            </svg>
          </div>
          <div className="absolute left-0 top-[2%] w-[34%] -rotate-3 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_18px_40px_-18px_rgba(23,21,37,0.45)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/samples/nishkam-700.webp")} alt="Before: original selfie" className="aspect-[4/5] w-full rounded-xl object-cover" />
            <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink shadow">Before</span>
          </div>
          <svg aria-hidden viewBox="0 0 100 80" className="absolute left-[14%] top-[46%] w-[20%] text-brand-2" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
            <path d="M8 6c-4 30 18 52 70 54" />
            <path d="m66 48 14 12-16 8" />
          </svg>
        </div>
      </div>
    </section>
  );
}
