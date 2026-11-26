import { SITE } from "@/lib/site";
import type { Metadata } from "next";
import { EditorApp } from "@/components/editor/EditorApp";

export const metadata: Metadata = {
  title: "Editor – Create your profile picture",
  description: "Free online profile picture editor: remove the background, apply templates, borders and filters, preview on every platform and download in HD.",
  alternates: { canonical: `${SITE.url}/editor` },
};

export default function EditorPage() {
  return <EditorApp />;
}
