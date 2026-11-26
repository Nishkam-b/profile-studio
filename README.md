# Profile Studio — by Nishtek

> Your identity. Your style. Your profile picture.

A free, privacy-first profile picture studio. Remove the background on-device, apply 40 editable templates, add backgrounds, borders, glows and filters, preview on 8 platforms and export PNG/JPG/WebP up to 2048 px (or custom up to 8192 px). No signup, no watermark.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm run start   # production
```

Requires Node 20+. No API keys are needed.

## Deploy

Any Next.js host works (Vercel, Netlify, a Node server, Docker).

1. Set `NEXT_PUBLIC_SITE_URL` to your real domain (used for canonical URLs, sitemap, robots and Open Graph). Default: `https://profilestudio.nishtek.com`.
2. `npm run build` and deploy. Vercel: import the repo, no extra settings.

The ONNX Runtime WebAssembly file (~26 MB) is bundled under `/_next/static/media` and served from your own domain. The MODNet model weights (~25 MB) are fetched from the Hugging Face model hub on the first background removal and cached by the browser. To self-host the model instead, copy `Xenova/modnet` into `public/models/` and set `env.localModelPath = "/models/"` + `env.allowLocalModels = true` in `src/lib/bg/worker.ts`.

## Credentials

| Feature | Credential | Required? |
| --- | --- | --- |
| Background removal (default, on-device MODNet) | none | — |
| Optional remote background removal | `NEXT_PUBLIC_BG_REMOVAL_URL` — an endpoint that accepts `multipart/form-data` with an `image` field and returns a PNG with transparency | No |

If `NEXT_PUBLIC_BG_REMOVAL_URL` is set, the editor discloses that photos are sent to that host before processing. Never put secret API keys in `NEXT_PUBLIC_*` variables; put a small server proxy in front of a paid provider instead.

### Model licensing

- **MODNet** (`Xenova/modnet`, ONNX port of ZHKKKe/MODNet) — Apache-2.0. Commercial use permitted. This is what ships.
- **RMBG-2.0 / RMBG-1.4 (BRIA)** were evaluated and **not** used: their weights are released for non-commercial use only and require a commercial agreement with BRIA. If you license RMBG-2.0, run it behind `NEXT_PUBLIC_BG_REMOVAL_URL` or add another provider in `src/lib/bg/providers.ts`.
- `@imgly/background-removal` was not used because it is AGPL-licensed.

## Architecture

```
src/
  app/                      routes: / (home), /editor, 7 SEO landing pages ([slug]),
                            about/privacy/terms/contact, sitemap.ts, robots.ts, opengraph-image.tsx
  lib/editor/               ── image editing core (no React UI)
    types.ts                Doc: the single, serialisable editing state
    defaults.ts             default doc + migration (normalizeDoc)
    render.ts               canvas renderer: one pure function for preview, thumbnails & export
    pipeline.ts             doc + untouched assets → render input (memoised cut-out/adjustments)
    imageOps.ts             pixel ops: adjustments, filters, sharpen, blur, matte refinement
    patterns.ts             10 procedural, seeded patterns
    templates.ts            template engine: 40 editable template configs
    store.ts                zustand store: doc, assets, undo/redo (coalesced slider drags)
    export.ts               export engine (PNG/JPG/WebP, any size, transparent option)
    assets.ts               upload validation, decoding, sample assets
  lib/bg/                   background processing
    worker.ts               Web Worker running MODNet via transformers.js + ONNX Runtime (WASM)
    providers.ts            provider abstraction: on-device (default) or HTTP service
  lib/persist.ts            IndexedDB project storage (auto-expires after 24 h)
  lib/brandkit.ts           Brand Kit in localStorage
  lib/platforms.ts          platform data for previews
  components/home/          homepage sections
  components/editor/        editor shell, canvas stage, contextual panels, export dialog
  components/shared/        CompositionPreview (lazy live thumbnails using the real renderer)
scripts/
  make-cutout.mjs           regenerate the sample cut-out with the same model in Node
  prep-samples.mjs          produce web-sized sample images
```

**Non-destructive model.** The uploaded file is kept byte-for-byte (`assets.source`) and decoded once (`assets.photo`). The matte from background removal is stored separately (`assets.mask`). Everything else — background, template, shape, border, effects, adjustments, filter, position — is plain data in `Doc`. The renderer derives the image from `Doc + assets` every time, so templates never destroy the photo, undo/redo is a stack of docs, Reset restores the original upload, and exports are rendered fresh at the target size from full-resolution sources.

## Privacy

- Photos are processed in the browser; no upload endpoint exists in the default build.
- The current project is saved in IndexedDB for refresh-recovery, deleted after 24 h or via **Clear session & delete photo**.
- Brand Kit holds settings only (no images).

## Credits

Made with care by Nishtek. Vibecoded by [@nishkambhatia](https://www.instagram.com/nishkambhatia/).
