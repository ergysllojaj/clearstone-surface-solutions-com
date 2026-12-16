import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.string() });
/** mega: grouped columns for the desktop mega menu (children stays the flat list used by mobile menu, sidebar and footer). */
const navItem = link.extend({
  children: z.array(link).optional(),
  mega: z.object({ groups: z.array(z.object({ title: z.string(), href: z.string().optional(), links: z.array(link) })), all: link }).optional(),
});
const image = z.object({ src: z.string(), alt: z.string() });
const heading = z.object({ eyebrow: z.string().optional(), title: z.string(), text: z.string().optional() });
const pageBanner = z.object({ title: z.string(), crumb: z.string(), background: z.string() });
const missionBlock = z.object({ title: z.string(), text: z.string(), icon: z.string(), image });
const service = z.object({ title: z.string(), text: z.string(), href: z.string().optional(), image });
/** A service line in a grouped list: optional link and a partner note such as "with our tree partner". */
const serviceItem = z.object({ label: z.string(), href: z.string().optional(), note: z.string().optional() });
const serviceGroup = z.object({ id: z.string().optional(), title: z.string(), href: z.string().optional(), summary: z.string().optional(), items: z.array(serviceItem), more: link.optional(), wide: z.boolean().optional(), image: image.optional(), icon: z.string().optional() });

/** Shared site settings: contact, header, navigation, footer. */
const site = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/site' }),
  schema: z.object({
    name: z.string(),
    legalName: z.string(),
    tagline: z.string(),
    url: z.string(),
    favicon: z.string(),
    logo: image,
    phone: z.object({ display: z.string(), href: z.string() }),
    email: z.string(),
    address: z.string(),
    mapsUrl: z.string(),
    hours: z.string(),
    topBarText: z.string(),
    socials: z.array(z.object({ network: z.enum(['facebook', 'instagram', 'linkedin', 'tiktok', 'youtube']), href: z.string() })),
    nav: z.array(navItem),
    quoteCta: link,
    footer: z.object({
      about: z.string(),
      callBar: z.object({ title: z.string(), background: z.string(), cta: link }),
      columns: z.array(z.object({ title: z.string(), href: z.string().optional(), links: z.array(link) })),
      mapEmbed: z.string(),
      copyright: z.string(),
    }),
  }),
});

/** Page content. Sections are optional so other pages can reuse the same schema. */
const pages = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/pages' }),
  schema: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    hero: z.object({ eyebrow: z.string(), title: z.string(), tagline: z.string(), text: z.string(), background: z.string(), cta: link }).optional(),
    features: z.array(z.object({ icon: z.string(), title: z.string(), text: z.string(), variant: z.enum(['brand', 'light']) })).optional(),
    about: heading.extend({ paragraphs: z.array(z.string()), cta: link.optional(), image }).optional(),
    residential: heading.extend({ services: z.array(service) }).optional(),
    ctaBanner: z.object({ title: z.string(), text: z.string(), background: z.string(), cta: link }).optional(),
    counters: z.array(z.object({ label: z.string(), value: z.number(), suffix: z.string() })).optional(),
    commercial: heading.extend({ services: z.array(service) }).optional(),
    process: z.object({ title: z.string(), background: z.string(), steps: z.array(z.object({ title: z.string(), text: z.string(), ribbon: z.string() })), cta: link }).optional(),
    whyUs: heading.extend({ paragraphs: z.array(z.string()), image }).optional(),
    testimonials: heading.extend({ reviews: z.array(z.object({ name: z.string(), rating: z.number(), text: z.string() })) }).optional(),

    /** Home: one services section with Residential / Commercial tabs. */
    serviceTabs: heading.extend({ tabs: z.array(z.object({ id: z.string(), label: z.string(), groups: z.array(serviceGroup), cta: link.optional() })) }).optional(),

    // Inner pages
    banner: pageBanner.optional(),
    gridFromHome: z.enum(['residential', 'commercial']).optional(),
    aboutIntro: z.object({ eyebrow: z.string(), title: z.string(), html: z.string(), image }).optional(),
    mission: missionBlock.optional(),
    vision: missionBlock.optional(),
    values: z.object({ title: z.string(), items: z.array(z.object({ title: z.string(), text: z.string() })) }).optional(),
    ctaBannerFromHome: z.boolean().optional(),
    /** Commercial services page (/commercial-pressure-washing/). */
    commercialPage: z.object({
      tag: z.string(), lede: z.string(), ctas: z.array(link),
      intro: z.object({ eyebrow: z.string(), title: z.string(), image }),
      credentials: z.array(z.object({ title: z.string(), text: z.string() })),
      pcp: z.object({ eyebrow: z.string(), title: z.string(), big: z.string(), strong: z.string(), text: z.string(), ticks: z.array(z.string()), cta: link, compare: z.object({ title: z.string(), before: z.string(), after: z.string() }) }),
      services: heading.extend({ groups: z.array(serviceGroup), note: z.string() }),
      industries: heading.extend({ tiles: z.array(z.object({ title: z.string(), text: z.string(), href: z.string().optional() })) }),
      government: heading.extend({
        logos: z.array(image.extend({ label: z.string() })), badges: z.array(z.object({ title: z.string(), text: z.string() })), cta: link,
        info: z.object({ title: z.string(), rows: z.array(z.tuple([z.string(), z.string()])), naics: z.array(z.tuple([z.string(), z.string()])) }),
      }),
      why: z.object({ title: z.string(), items: z.array(z.object({ icon: z.enum(['shield', 'cross', 'clock']), title: z.string(), text: z.string() })) }),
      faqTitle: z.string(), faqs: z.array(z.object({ q: z.string(), a: z.string() })),
    }).optional(),
    team: z.object({ eyebrow: z.string(), title: z.string(), members: z.array(z.object({ name: z.string(), role: z.string(), image })) }).optional(),
    contactCards: z.array(z.object({ icon: z.string(), title: z.string(), text: z.string(), href: z.string() })).optional(),
    contactSection: z.object({
      title: z.string(), text: z.string(), mapEmbed: z.string(), mapTitle: z.string(),
      formTitle: z.string(), formText: z.string(), formEmbed: z.string(), formBackground: z.string(),
    }).optional(),
    areas: z.object({ eyebrow: z.string(), title: z.string(), columns: z.array(z.array(z.string())), mapEmbed: z.string() }).optional(),
    blog: z.object({
      posts: z.array(z.object({ title: z.string(), href: z.string(), image, badge: z.string(), excerpt: z.string(), readMore: z.string() })),
    }).optional(),
  }),
});

/** One entry per service detail page (/house-washing/, /fleet-washing/, …). Body/FAQ answers are sanitized HTML from the live site. */
const services = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/services' }),
  schema: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    group: z.enum(['residential', 'commercial']),
    themeTitle: z.string().optional(),
    banner: pageBanner,
    title: z.string(),
    image,
    body: z.string(),
    faqTitle: z.string(),
    faqPadding: z.string(),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })),
  }),
});

/** Single blog posts (/<slug>/). Body is sanitized HTML from the live post content. */
const posts = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/posts' }),
  schema: z.object({
    seo: z.object({ title: z.string(), description: z.string() }),
    title: z.string(),
    date: z.coerce.date(),
    image,
    body: z.string(),
  }),
});

export const collections = { site, pages, services, posts };
