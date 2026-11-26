// Generates the transparent cut-out used by the homepage demos.
// Uses the same open model (MODNet, Apache-2.0) the editor runs in the browser.
// Usage: node scripts/make-cutout.mjs public/samples/nishkam.webp public/samples/nishkam-cutout.png
import { AutoModel, AutoProcessor, RawImage } from "@huggingface/transformers";
import sharp from "sharp";

const [, , input, output] = process.argv;
if (!input || !output) {
  console.error("Usage: node scripts/make-cutout.mjs <input> <output.png>");
  process.exit(1);
}

const model = await AutoModel.from_pretrained("Xenova/modnet", { dtype: "fp32" });
const processor = await AutoProcessor.from_pretrained("Xenova/modnet");

const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const image = new RawImage(new Uint8ClampedArray(data), info.width, info.height, 3);
const { pixel_values } = await processor(image);
const { output: matte } = await model({ input: pixel_values });

const mask = await RawImage.fromTensor(matte[0].mul(255).to("uint8")).resize(info.width, info.height);
const rgba = Buffer.alloc(info.width * info.height * 4);
for (let i = 0; i < info.width * info.height; i++) {
  rgba[i * 4] = data[i * 3];
  rgba[i * 4 + 1] = data[i * 3 + 1];
  rgba[i * 4 + 2] = data[i * 3 + 2];
  rgba[i * 4 + 3] = mask.data[i];
}
await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(output);
console.log(`Saved ${output} (${info.width}x${info.height})`);
