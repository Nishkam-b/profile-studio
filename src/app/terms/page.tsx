import { SITE } from "@/lib/site";
import type { Metadata } from "next";
import { InfoPage } from "@/components/site/InfoPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms for using Profile Studio, the free profile picture maker by Nishtek.",
  alternates: { canonical: `${SITE.url}/terms` },
};

export default function TermsPage() {
  return (
    <InfoPage title="Terms of Service" updated="27 November 2026">
      <p>By using Profile Studio you agree to these simple terms.</p>
      <h2>Using the tool</h2>
      <ul>
        <li>Profile Studio is provided free of charge, as is, without warranties of any kind.</li>
        <li>Only upload photos you own or have permission to use. You are responsible for the images you create.</li>
        <li>Don&apos;t use Profile Studio to impersonate others or create unlawful, harmful or misleading content.</li>
      </ul>
      <h2>Your content</h2>
      <p>You keep all rights to your photos and the images you export. Downloads carry no watermark and you may use them anywhere, including commercially.</p>
      <h2>Third-party components</h2>
      <p>
        Background removal uses the open-source MODNet model (Apache-2.0 licence) via transformers.js and ONNX Runtime Web. Template styles are original to Profile Studio. Platform names are used only to describe compatibility; previews are approximations and not affiliated with or endorsed by those platforms.
      </p>
      <h2>Changes</h2>
      <p>We may update the tool and these terms. Continued use after changes means you accept the updated terms.</p>
    </InfoPage>
  );
}
