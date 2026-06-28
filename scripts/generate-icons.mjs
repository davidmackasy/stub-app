import sharp from "sharp";
import { mkdir } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function svg(size) {
  const rx = Math.round(size * 0.2);
  const fontSize = Math.round(size * 0.45);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="100%" height="100%" rx="${rx}" fill="#34d399"/>
  <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${fontSize}" font-weight="700" fill="#022c22">S</text>
</svg>`);
}

async function main() {
  const outDir = path.join(__dirname, "..", "public", "icons");
  await mkdir(outDir, { recursive: true });
  await sharp(svg(192)).png().toFile(path.join(outDir, "icon-192.png"));
  await sharp(svg(512)).png().toFile(path.join(outDir, "icon-512.png"));
  console.log("PWA icons generated");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
