/// <reference lib="webworker" />
// Background-removal worker. Runs the MODNet portrait-matting model (Apache-2.0)
// entirely in the browser with ONNX Runtime Web via transformers.js.
// The photo never leaves the device; only the model weights are downloaded (and cached).
import { AutoModel, AutoProcessor, RawImage, env } from "@huggingface/transformers";

env.allowLocalModels = false;

const MODEL_ID = "Xenova/modnet";

type Req = { id: number; width: number; height: number; data: Uint8ClampedArray };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let loaded: Promise<{ model: any; processor: any; device: string }> | null = null;

function post(msg: unknown, transfer: Transferable[] = []) {
  (self as unknown as DedicatedWorkerGlobalScope).postMessage(msg, transfer);
}

async function load() {
  const files = new Map<string, { loaded: number; total: number }>();
  const progress_callback = (p: { status: string; file?: string; loaded?: number; total?: number }) => {
    if (p.status === "progress" && p.file) {
      files.set(p.file, { loaded: p.loaded ?? 0, total: p.total ?? 0 });
      let l = 0;
      let t = 0;
      files.forEach((f) => {
        l += f.loaded;
        t += f.total;
      });
      post({ type: "progress", stage: "loading-model", progress: t ? l / t : 0 });
    }
  };
  const processor = await AutoProcessor.from_pretrained(MODEL_ID, { progress_callback });
  // WASM (CPU) is used deliberately: in testing, MODNet on the WebGPU backend produced a
  // corrupted matte, while WASM matches the reference output and runs in ~2 s.
  const model = await AutoModel.from_pretrained(MODEL_ID, { device: "wasm", dtype: "fp32", progress_callback });
  return { model, processor, device: "wasm" };
}

self.onmessage = async (e: MessageEvent<Req>) => {
  const { id, width, height, data } = e.data;
  try {
    if (!loaded) loaded = load();
    let ctx;
    try {
      ctx = await loaded;
    } catch (err) {
      loaded = null;
      throw err;
    }
    post({ type: "progress", stage: "processing", progress: 0.2 });
    const image = new RawImage(data, width, height, 4).rgb();
    const { pixel_values } = await ctx.processor(image);
    post({ type: "progress", stage: "processing", progress: 0.5 });
    const { output } = await ctx.model({ input: pixel_values });
    post({ type: "progress", stage: "processing", progress: 0.85 });
    const matte = await RawImage.fromTensor(output[0].mul(255).to("uint8")).resize(width, height);
    const alpha = new Uint8ClampedArray(matte.data);
    post({ type: "result", id, width, height, alpha, device: ctx.device }, [alpha.buffer]);
  } catch (err) {
    post({ type: "error", id, message: err instanceof Error ? err.message : String(err) });
  }
};
