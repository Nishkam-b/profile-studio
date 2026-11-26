// Background-removal service abstraction.
// Default: on-device MODNet (no API key, photo never uploaded).
// Optional: any HTTP service that accepts an image and returns a PNG with transparency,
// enabled with NEXT_PUBLIC_BG_REMOVAL_URL (see README). The UI discloses which one is in use.
"use client";
import { createCanvas, ctx2d, scaleToMax } from "../editor/imageOps";

export type RemovalProgress = { stage: "loading-model" | "processing" | "uploading"; progress: number };

export interface BackgroundRemovalProvider {
  id: string;
  label: string;
  runsOnDevice: boolean;
  disclosure: string;
  /** Returns a matte canvas (subject in the alpha channel) the same size as `photo`. */
  removeBackground(photo: HTMLCanvasElement, onProgress: (p: RemovalProgress) => void): Promise<HTMLCanvasElement>;
}

/** Max resolution sent to the model; the matte is upscaled smoothly afterwards. */
const MODEL_INPUT_MAX = 1536;

function maskFromAlpha(alpha: Uint8ClampedArray, w: number, h: number, outW: number, outH: number) {
  const small = createCanvas(w, h);
  const sctx = ctx2d(small);
  const img = sctx.createImageData(w, h);
  for (let i = 0; i < alpha.length; i++) {
    img.data[i * 4] = 255;
    img.data[i * 4 + 1] = 255;
    img.data[i * 4 + 2] = 255;
    img.data[i * 4 + 3] = alpha[i];
  }
  sctx.putImageData(img, 0, 0);
  if (w === outW && h === outH) return small;
  const out = createCanvas(outW, outH);
  const octx = ctx2d(out);
  octx.imageSmoothingQuality = "high";
  octx.drawImage(small, 0, 0, outW, outH);
  return out;
}

class LocalModnetProvider implements BackgroundRemovalProvider {
  id = "local-modnet";
  label = "On-device AI (MODNet)";
  runsOnDevice = true;
  disclosure = "Runs in your browser. Your photo is never uploaded; only the open-source model (~25 MB) is downloaded once and cached.";
  private worker: Worker | null = null;
  private seq = 0;

  private getWorker() {
    if (!this.worker) this.worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    return this.worker;
  }

  removeBackground(photo: HTMLCanvasElement, onProgress: (p: RemovalProgress) => void) {
    const input = scaleToMax(photo, MODEL_INPUT_MAX);
    const data = ctx2d(input).getImageData(0, 0, input.width, input.height).data;
    const id = ++this.seq;
    const worker = this.getWorker();
    return new Promise<HTMLCanvasElement>((resolve, reject) => {
      const onMsg = (e: MessageEvent) => {
        const m = e.data;
        if (m.type === "progress") onProgress({ stage: m.stage, progress: m.progress });
        else if (m.id !== id) return;
        else if (m.type === "result") {
          cleanup();
          resolve(maskFromAlpha(m.alpha, m.width, m.height, photo.width, photo.height));
        } else if (m.type === "error") {
          cleanup();
          reject(new Error(m.message));
        }
      };
      const onErr = (e: ErrorEvent) => {
        cleanup();
        reject(new Error(e.message || "The background removal worker crashed."));
      };
      const cleanup = () => {
        worker.removeEventListener("message", onMsg);
        worker.removeEventListener("error", onErr);
      };
      worker.addEventListener("message", onMsg);
      worker.addEventListener("error", onErr);
      worker.postMessage({ id, width: input.width, height: input.height, data }, [data.buffer]);
    });
  }
}

class HttpProvider implements BackgroundRemovalProvider {
  id = "http";
  label = "Remote background removal service";
  runsOnDevice = false;
  disclosure: string;
  constructor(private url: string) {
    this.disclosure = `Your photo is sent to ${new URL(url).host} for processing and is not stored by Profile Studio.`;
  }
  async removeBackground(photo: HTMLCanvasElement, onProgress: (p: RemovalProgress) => void) {
    onProgress({ stage: "uploading", progress: 0.1 });
    const input = scaleToMax(photo, 2048);
    const blob: Blob = await new Promise((res, rej) => input.toBlob((b) => (b ? res(b) : rej(new Error("Encode failed"))), "image/png"));
    const form = new FormData();
    form.append("image", blob, "photo.png");
    const resp = await fetch(this.url, { method: "POST", body: form });
    if (!resp.ok) throw new Error(`Background service responded ${resp.status}`);
    onProgress({ stage: "processing", progress: 0.8 });
    const bmp = await createImageBitmap(await resp.blob());
    const c = createCanvas(bmp.width, bmp.height);
    ctx2d(c).drawImage(bmp, 0, 0);
    const d = ctx2d(c).getImageData(0, 0, c.width, c.height).data;
    const alpha = new Uint8ClampedArray(c.width * c.height);
    for (let i = 0; i < alpha.length; i++) alpha[i] = d[i * 4 + 3];
    return maskFromAlpha(alpha, c.width, c.height, photo.width, photo.height);
  }
}

let provider: BackgroundRemovalProvider | null = null;
export function getRemovalProvider(): BackgroundRemovalProvider {
  if (!provider) {
    const url = process.env.NEXT_PUBLIC_BG_REMOVAL_URL;
    provider = url ? new HttpProvider(url) : new LocalModnetProvider();
  }
  return provider;
}
