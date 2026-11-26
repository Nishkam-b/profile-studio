// Platform reference data. Recommended sizes are common guidance and can change;
// previews in the app are visual approximations, not reproductions of the live sites.
export type PlatformId = "linkedin" | "instagram" | "youtube" | "whatsapp" | "facebook" | "discord" | "x" | "gmail";

export type Platform = {
  id: PlatformId;
  name: string;
  color: string;
  mark: string; // short lettermark used for the badge
  recommended: number; // square px
  crop: "circle";
  note: string;
};

export const PLATFORMS: Platform[] = [
  { id: "linkedin", name: "LinkedIn", color: "#0A66C2", mark: "in", recommended: 400, crop: "circle", note: "Shown as a circle. Upload at least 400×400; larger is fine." },
  { id: "instagram", name: "Instagram", color: "#E1306C", mark: "IG", recommended: 320, crop: "circle", note: "Displays small (about 110 px). Keep your face centred and large." },
  { id: "youtube", name: "YouTube", color: "#FF0000", mark: "YT", recommended: 800, crop: "circle", note: "800×800 recommended; it is shown as small as 98 px." },
  { id: "whatsapp", name: "WhatsApp", color: "#25D366", mark: "WA", recommended: 640, crop: "circle", note: "Circular crop in chats; square in the full-size view." },
  { id: "facebook", name: "Facebook", color: "#1877F2", mark: "f", recommended: 720, crop: "circle", note: "Circle crop. Upload at least 320×320 for sharp results." },
  { id: "discord", name: "Discord", color: "#5865F2", mark: "D", recommended: 512, crop: "circle", note: "128×128 minimum; a status dot covers the bottom-right." },
  { id: "x", name: "X", color: "#0F1419", mark: "X", recommended: 400, crop: "circle", note: "400×400 recommended, shown as a circle." },
  { id: "gmail", name: "Gmail", color: "#EA4335", mark: "G", recommended: 250, crop: "circle", note: "Google account photos appear tiny – use a tight crop." },
];

export function getPlatform(id: string | null | undefined) {
  return PLATFORMS.find((p) => p.id === id) ?? null;
}
