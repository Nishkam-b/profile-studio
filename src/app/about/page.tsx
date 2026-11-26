import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/site/InfoPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Profile Studio is a free, privacy-first profile picture studio by Nishtek.",
  alternates: { canonical: `${SITE.url}/about` },
};

export default function AboutPage() {
  return (
    <InfoPage title="About Profile Studio">
      <p className="text-lg text-ink">{SITE.tagline}</p>
      <p>
        Profile Studio is a free tool by Nishtek that turns an ordinary photo into a polished profile picture – without Photoshop, design skills, an account or a watermark.
      </p>
      <h2>What we believe</h2>
      <ul>
        <li>Core editing should be free and fast.</li>
        <li>Your photos are yours: they are processed on your device, not on our servers.</li>
        <li>A focused tool beats a bloated one. We do one job well.</li>
      </ul>
      <h2>How it works</h2>
      <p>
        Everything – background removal, templates, borders, adjustments and export – runs in your browser using HTML Canvas and an open-source portrait-matting model. <Link href="/editor">Open the editor</Link> to try it.
      </p>
    </InfoPage>
  );
}
