// Content for the search landing pages. Each page has unique copy and opens the
// editor with a relevant preset (template / shape / tool / action).
export type SeoPage = {
  slug: string;
  title: string; // <title>
  description: string; // meta description
  h1: string;
  intro: string;
  query: Record<string, string>; // editor presets
  exampleTemplates: string[];
  tipsTitle: string;
  tips: { title: string; text: string }[];
  faq: { q: string; a: string }[];
};

export const SEO_PAGES: SeoPage[] = [
  {
    slug: "linkedin-profile-picture",
    title: "LinkedIn Profile Picture Maker – Free, No Signup",
    description: "Make a professional LinkedIn profile picture in seconds. Remove the background, add a clean studio backdrop, preview the circle crop and download at 400×400 or larger.",
    h1: "LinkedIn profile picture maker",
    intro: "Recruiters see your photo before they read a word. Turn a casual selfie into a clean, well-lit headshot with a neutral or brand-colour background – free and without uploading your photo anywhere.",
    query: { template: "pro-studio-grey", platform: "linkedin" },
    exampleTemplates: ["pro-studio-grey", "pro-navy", "pro-soft-blue", "pro-clean-ring"],
    tipsTitle: "What makes a great LinkedIn photo",
    tips: [
      { title: "Face fills about 60% of the frame", text: "LinkedIn crops to a circle and shows it small in comments. Zoom in so your face is clearly visible at 48 px." },
      { title: "Calm, neutral background", text: "Studio grey, soft blue or navy keep attention on you. Avoid busy patterns." },
      { title: "Export at 400 × 400 or larger", text: "Profile Studio exports up to 2048 × 2048 so your photo stays sharp on high-resolution screens." },
    ],
    faq: [
      { q: "What size should a LinkedIn profile picture be?", a: "LinkedIn recommends at least 400 × 400 pixels. Exporting at 1024 × 1024 is a safe choice that stays sharp everywhere." },
      { q: "Will LinkedIn crop my photo?", a: "Yes – it is displayed as a circle. Use the platform preview in the editor to check that nothing important is cut off." },
      { q: "Can I add my brand colour?", a: "Yes. Save your colours in the Brand Kit and apply them as a solid or gradient background." },
    ],
  },
  {
    slug: "instagram-profile-picture",
    title: "Instagram Profile Picture Maker – Aesthetic PFPs",
    description: "Create an aesthetic Instagram profile picture: remove the background, add gradients, patterns and story-style rings, and see exactly how it looks in the tiny profile circle.",
    h1: "Instagram profile picture maker",
    intro: "Your Instagram photo is shown in a circle about 110 pixels wide. Bold colour, a simple background and a tight crop make it recognisable in feeds, stories and DMs.",
    query: { template: "creator-violet", platform: "instagram" },
    exampleTemplates: ["creator-violet", "creator-ring", "aes-peach", "aes-dusk"],
    tipsTitle: "Make it pop in a tiny circle",
    tips: [
      { title: "Use colour contrast", text: "A vibrant gradient behind a cut-out makes your face stand out at thumbnail size." },
      { title: "Keep it simple", text: "Small details disappear. One background, one border at most." },
      { title: "Match your feed", text: "Pick colours from your feed and save them to your Brand Kit to stay consistent." },
    ],
    faq: [
      { q: "What is the Instagram profile picture size?", a: "Instagram displays it at about 110 × 110 px but stores a larger version. Upload 320 × 320 or more – 1024 × 1024 works well." },
      { q: "Can I make a transparent PNG for Instagram?", a: "Instagram doesn't keep transparency, so it's better to choose a background colour or gradient." },
      { q: "Is it really free?", a: "Yes. No signup, no watermark, and your photo stays on your device." },
    ],
  },
  {
    slug: "professional-profile-picture",
    title: "Professional Profile Picture & Headshot Maker",
    description: "Create a professional headshot from any photo. Clean background removal, studio backdrops, subtle adjustments and HD export – for LinkedIn, resumes, websites and email.",
    h1: "Professional profile picture & headshot maker",
    intro: "You don't need a studio for a polished headshot. Remove the background, choose a studio-style backdrop, warm up the light a touch and export a crisp, professional photo for every work profile.",
    query: { template: "pro-studio-grey" },
    exampleTemplates: ["pro-studio-grey", "pro-charcoal", "pro-warm-beige", "pro-square-studio"],
    tipsTitle: "Headshot checklist",
    tips: [
      { title: "Natural light, facing a window", text: "Then use Exposure and Temperature to fine-tune the result." },
      { title: "Shoulders in frame", text: "A head-and-shoulders crop looks most professional. Drag the photo to position it." },
      { title: "One photo, every platform", text: "Use the same style everywhere: LinkedIn, Gmail, Slack, Teams and your website." },
    ],
    faq: [
      { q: "Can I use this for my resume?", a: "Yes. Use the Rounded or Square shape and export as JPG or PNG at 1024 px or larger." },
      { q: "Does it change my face?", a: "No. Profile Studio doesn't generate or alter faces. It separates you from the background and applies standard photo adjustments you control." },
      { q: "Which background looks most professional?", a: "Neutral greys, soft blues and navy are safe choices. Try Studio Grey, Executive Navy or Soft Blue." },
    ],
  },
  {
    slug: "gaming-avatar-maker",
    title: "Gaming Avatar Maker – Neon PFPs for Discord, Twitch & Steam",
    description: "Make a gaming avatar from your photo: neon glow rings, dark gradients, hexagon frames and cyber patterns. Free, no signup, HD export.",
    h1: "Gaming avatar maker",
    intro: "Stand out in the lobby. Cut yourself out, drop in a dark backdrop and add a neon glow ring or hexagon frame – then export a crisp avatar for Discord, Twitch, Steam or Xbox.",
    query: { template: "game-neon-purple" },
    exampleTemplates: ["game-neon-purple", "game-cyber-cyan", "game-red-alert", "game-synthwave"],
    tipsTitle: "Level up your avatar",
    tips: [
      { title: "Pick a signature colour", text: "Match your glow colour to your channel or team colours." },
      { title: "Try the hexagon frame", text: "Shapes → Hexagon gives an instant esports look." },
      { title: "Add a subject shadow", text: "It lifts you off the background for a 3D feel." },
    ],
    faq: [
      { q: "Which size is best for gaming platforms?", a: "Export 512 × 512 for Discord and Steam, or 1024 × 1024 if you want extra sharpness." },
      { q: "Can I make an animated avatar?", a: "Not yet – Profile Studio exports still images (PNG, JPG, WebP)." },
      { q: "Can I use my own background art?", a: "Yes. Background → Image lets you upload any image, then blur, zoom and reposition it." },
    ],
  },
  {
    slug: "discord-profile-picture",
    title: "Discord Profile Picture Maker – Free Discord PFP",
    description: "Make a Discord profile picture that reads well next to your status dot. Neon rings, dark themes, circle preview and 512×512 export – free, no account.",
    h1: "Discord profile picture maker",
    intro: "Discord shows your avatar as a small circle with a status dot in the corner. Design for that: keep your face centred, use strong contrast with Discord's dark theme, and check it in the preview.",
    query: { template: "game-neon-purple", platform: "discord" },
    exampleTemplates: ["game-neon-purple", "creator-electric", "fun-sticker", "min-noir"],
    tipsTitle: "Discord-ready in three steps",
    tips: [
      { title: "Mind the status dot", text: "It covers the bottom-right of your avatar. Keep your face away from that corner." },
      { title: "Bright edge on dark mode", text: "A neon or white outline keeps your avatar visible on dark backgrounds." },
      { title: "Export 512 × 512", text: "Discord needs at least 128 × 128; 512 keeps it crisp." },
    ],
    faq: [
      { q: "What is the Discord avatar size?", a: "The minimum is 128 × 128 px. Export 512 × 512 PNG for the best result." },
      { q: "Can I keep a transparent background?", a: "Discord displays avatars in a circle and fills transparency. A solid or gradient background usually looks better." },
      { q: "Do I need Nitro?", a: "No. Static profile pictures work on every Discord account." },
    ],
  },
  {
    slug: "circle-crop",
    title: "Circle Crop Image Online – Free Circular Profile Picture",
    description: "Crop any photo into a perfect circle online. Position and zoom, add a border, keep the corners transparent and download a round PNG – free, in your browser.",
    h1: "Circle crop an image online",
    intro: "Need a round photo for a website, slide or email signature? Drop in an image, drag it into position and download a perfect circle with transparent corners.",
    query: { shape: "circle", tool: "shapes" },
    exampleTemplates: ["min-thin-line", "pro-clean-ring", "creator-ring", "min-double"],
    tipsTitle: "Circle crop tips",
    tips: [
      { title: "Download as PNG", text: "PNG and WebP keep the corners outside the circle transparent. JPG fills them with white." },
      { title: "Add breathing room", text: "Use Padding to leave space for an outer border or glow." },
      { title: "Other shapes too", text: "Switch between circle, square, rounded square and hexagon at any time." },
    ],
    faq: [
      { q: "How do I keep the corners transparent?", a: "Choose PNG or WebP when downloading and leave “Outside the shape” set to Transparent." },
      { q: "Can I crop to a rounded square?", a: "Yes – open Shapes and choose Rounded or Square." },
      { q: "Is my image uploaded?", a: "No. Cropping and exporting happen entirely in your browser." },
    ],
  },
  {
    slug: "remove-background",
    title: "Remove Background from Photo – Free, On-Device",
    description: "Remove the background from portraits for free, right in your browser. Clean hair edges, transparent PNG export or a new background in one click. No upload, no signup.",
    h1: "Remove the background from your photo",
    intro: "Profile Studio separates you from the background using an open-source portrait-matting model that runs on your own device. Keep it transparent, or replace it with a colour, gradient, pattern or another photo.",
    query: { action: "remove-bg", tool: "background" },
    exampleTemplates: ["creator-violet", "pro-navy", "fun-sunny", "aes-blush-dots"],
    tipsTitle: "Get the cleanest cut-out",
    tips: [
      { title: "Use a portrait photo", text: "The model is tuned for people. Head-and-shoulders photos give the best edges." },
      { title: "Refine the edge", text: "Edge shift trims halos or keeps more hair; Feather softens the outline." },
      { title: "Transparent PNG", text: "Choose Transparent and export as PNG or WebP to keep the cut-out." },
    ],
    faq: [
      { q: "Is the background removal really free?", a: "Yes. It runs on your device, so there are no per-image costs and no limits." },
      { q: "Is my photo uploaded to a server?", a: "No. Only the model (about 25 MB) is downloaded once and cached by your browser. Your photo never leaves your device." },
      { q: "Does it work on objects or pets?", a: "It's designed for people. Other subjects may work but results vary." },
    ],
  },
];

export function getSeoPage(slug: string) {
  return SEO_PAGES.find((p) => p.slug === slug) ?? null;
}
