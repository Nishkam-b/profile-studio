// Builds web-sized sample assets from the original photo + MODNet cut-out.
import sharp from "sharp";
const dir = "public/samples";
await sharp(`${dir}/nishkam-cutout.png`).webp({ quality: 90, alphaQuality: 100 }).toFile(`${dir}/nishkam-cutout.webp`);
await sharp(`${dir}/nishkam-cutout.png`).resize(900).webp({ quality: 88, alphaQuality: 100 }).toFile(`${dir}/nishkam-cutout-900.webp`);
await sharp(`${dir}/nishkam-cutout.png`).resize(600).png({ compressionLevel: 9 }).toFile(`${dir}/nishkam-cutout-og.png`);
await sharp(`${dir}/nishkam.webp`).resize(700).webp({ quality: 85 }).toFile(`${dir}/nishkam-700.webp`);
console.log("done");
