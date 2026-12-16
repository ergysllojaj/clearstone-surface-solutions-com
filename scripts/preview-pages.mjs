// Turns the normal build (dist/) into a GitHub Pages preview served from a sub-folder, e.g. /clearstone-surface-solutions-com/.
// - Prefixes every root-relative URL ("/about/", "/_astro/…", "/images/…") with the base path.
// - Hides the preview from search engines (noindex meta + robots.txt Disallow). Canonical URLs still point to the real domain.
// Usage: node scripts/preview-pages.mjs /clearstone-surface-solutions-com
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const base = (process.argv[2] || '').replace(/\/$/, '');
if (!base.startsWith('/')) throw new Error('Pass the base path, e.g. /clearstone-surface-solutions-com');
const dist = 'dist';
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

// A root-relative URL starts with "/" but not "//" (protocol-relative) and isn't already prefixed.
const fix = (u) => (u.startsWith('/') && !u.startsWith('//') && !u.startsWith(base + '/') ? base + u : u);

let files = 0;
for (const file of walk(dist)) {
  const ext = extname(file);
  if (!['.html', '.css', '.js', '.xml'].includes(ext)) continue;
  let s = readFileSync(file, 'utf8');
  const before = s;
  if (ext === '.html') {
    s = s.replace(/\b(href|src|action|poster)="([^"]*)"/g, (m, a, u) => `${a}="${fix(u)}"`);
    s = s.replace(/\bsrcset="([^"]*)"/g, (m, v) => `srcset="${v.split(',').map((p) => p.trim().replace(/^(\S+)/, (u) => fix(u))).join(', ')}"`);
    s = s.replace(/<head>/, '<head><meta name="robots" content="noindex, nofollow">');
  }
  if (ext === '.xml') {
    // Sitemap URLs are absolute to the real domain: leave them.
  }
  // url('/…') in inline styles and CSS; "/_astro/…" chunk paths in JS.
  s = s.replace(/url\((['"]?)(\/[^'")]+)\1\)/g, (m, q, u) => `url(${q}${fix(u)}${q})`);
  if (ext === '.js') s = s.replace(/(["'`])\/_astro\//g, `$1${base}/_astro/`);
  if (s !== before) { writeFileSync(file, s); files++; }
}
writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
writeFileSync(join(dist, '.nojekyll'), '');
console.log(`Preview prepared for ${base}/ (${files} files rewritten)`);
