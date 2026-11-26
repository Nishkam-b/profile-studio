import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE.url}/`),
  title: {
    default: "Profile Studio by Nishtek – Free Profile Picture Maker",
    template: "%s | Profile Studio by Nishtek",
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: ["profile picture maker", "pfp maker", "remove background", "linkedin profile picture", "avatar maker", "circle crop"],
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: "Profile Studio – Create your perfect profile picture",
    description: SITE.description,
    url: SITE.url,
    images: [{ url: `${SITE.url}/og.png`, width: 1200, height: 630, alt: "Profile Studio by Nishtek" }],
  },
  twitter: { card: "summary_large_image", images: [`${SITE.url}/og.png`], title: "Profile Studio – Create your perfect profile picture", description: SITE.description },
  alternates: { canonical: SITE.url },
};

export const viewport: Viewport = {
  themeColor: "#6D28D9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
