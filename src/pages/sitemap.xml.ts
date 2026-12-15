// sitemap.xml: every page, service and blog post.
import type { APIRoute } from 'astro';
import { getCollection, getEntry } from 'astro:content';

const pages = ['/', '/about/', '/residential-pressure-washing/', '/commercial-pressure-washing/', '/areas-we-serve/', '/blog/', '/contact/'];

export const GET: APIRoute = async () => {
  const site = (await getEntry('site', 'settings'))!.data;
  const services = await getCollection('services');
  const posts = await getCollection('posts');
  const urls = [
    ...pages.map((p) => ({ loc: p })),
    ...services.map((s) => ({ loc: `/${s.id}/` })),
    ...posts.map((p) => ({ loc: `/${p.id}/`, lastmod: p.data.date.toISOString().slice(0, 10) })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${new URL(u.loc, site.url).href}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
