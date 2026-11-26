import type { Metadata } from "next";
import { InfoPage } from "@/components/site/InfoPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Profile Studio handles your photos: processed on your device, never uploaded to our servers, never used for training.",
  alternates: { canonical: `${SITE.url}/privacy` },
};

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy" updated="27 November 2026">
      <p>Privacy is a core feature of Profile Studio, not an afterthought. This page explains, in plain language, what happens to your photos.</p>
      <h2>Your photos stay on your device</h2>
      <ul>
        <li>Photos you add are decoded, edited and exported inside your web browser. They are not uploaded to Profile Studio servers.</li>
        <li>Background removal runs on your device using the open-source MODNet model. The model file (about 25 MB) is downloaded from the Hugging Face model hub the first time you use it and cached by your browser. Your photo is not sent with that request.</li>
        <li>We never use your photos to train models, and we never publish them at a public URL.</li>
      </ul>
      <h2>Temporary storage</h2>
      <ul>
        <li>So you can continue after a refresh, your current project (photo, cut-out and settings) is kept in your browser&apos;s IndexedDB storage.</li>
        <li>It is deleted automatically after 24 hours, or immediately when you choose <strong>Clear session &amp; delete photo</strong> in the editor menu.</li>
        <li>Your Brand Kit (colours, favourite backgrounds/borders, saved styles) is stored in your browser&apos;s local storage. It contains settings only, not photos.</li>
      </ul>
      <h2>Optional third-party processing</h2>
      <p>
        If an operator of this site configures an external background-removal service, the editor clearly tells you before processing that your photo will be sent to that service, and names it. The default build processes everything locally.
      </p>
      <h2>No accounts, no tracking of your images</h2>
      <p>Profile Studio does not require signup. We don&apos;t collect your name or email to use the tool.</p>
      <h2>Contact</h2>
      <p>
        Questions? Reach Nishtek on <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>.
      </p>
    </InfoPage>
  );
}
