import type { Metadata } from "next";
import { InfoPage } from "@/components/site/InfoPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Nishtek about Profile Studio.",
  alternates: { canonical: `${SITE.url}/contact` },
};

export default function ContactPage() {
  return (
    <InfoPage title="Contact">
      <p>Have feedback, found a bug or want to suggest a template? We&apos;d love to hear from you.</p>
      <p>
        Send a message to Nishtek on Instagram:{" "}
        <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
          {SITE.instagramHandle}
        </a>
      </p>
      <p className="text-sm text-muted">Please don&apos;t send photos of other people without their permission.</p>
    </InfoPage>
  );
}
