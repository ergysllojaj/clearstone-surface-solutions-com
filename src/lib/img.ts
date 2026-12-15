// Responsive image helper: offers the 800px copy made by scripts/resize-images.mjs when it exists.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export function responsive(src: string, sizes: string) {
  if (!src.startsWith('/images/')) return { src };
  const small = src.replace(/\.(webp|png|jpe?g)$/i, '-800w.webp');
  if (!existsSync(join(process.cwd(), 'public', small))) return { src };
  return { src, srcset: `${small} 800w, ${src} 1600w`, sizes };
}
