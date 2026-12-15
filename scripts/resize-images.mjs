// Creates an 800px-wide "-800w.webp" copy of every image in public/images wider than 900px.
// Cards and thumbnails use it via srcset (src/lib/img.ts). Run: node scripts/resize-images.mjs
import sharp from 'sharp';
import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
for (const file of walk('public/images').filter((f) => /\.(webp|png|jpe?g)$/i.test(f) && !/-800w\.webp$/.test(f))) {
  const out = file.replace(/\.(webp|png|jpe?g)$/i, '-800w.webp');
  if (existsSync(out)) continue;
  const input = readFileSync(resolve(file)); // via fs: sharp can't open very long Windows paths
  const { width } = await sharp(input).metadata();
  if (!width || width <= 900) continue;
  writeFileSync(resolve(out), await sharp(input).resize({ width: 800 }).webp({ quality: 78 }).toBuffer());
  console.log('created', out);
}
