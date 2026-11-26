/** Sub-path the app is served from (e.g. "/profile-studio"), set at build time via BASE_PATH. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Prefix a public-folder path with the base path (plain <img>/fetch URLs are not rewritten by Next). */
export const asset = (p: string) => `${BASE_PATH}${p}`;

export const SITE = {
  name: "Profile Studio",
  by: "Nishtek",
  tagline: "Your identity. Your style. Your profile picture.",
  description:
    "Free online profile picture maker. Remove backgrounds, add beautiful backgrounds, templates, borders and effects, preview on every platform and download in HD. No signup, no watermark.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nishtek.in/profile-studio",
  instagram: "https://www.instagram.com/nishkambhatia/",
  instagramHandle: "@nishkambhatia",
};
