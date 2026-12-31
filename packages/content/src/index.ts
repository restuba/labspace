// Shape of every piece of labspace content, defined once. The site renders it,
// the API validates every write against it, and the dashboard will edit it.
// Types are inferred from the schemas, so the two can never drift apart.
import { z } from 'zod';

// ─── Building blocks ─────────────────────────────────────────────────────────
// Every string and list has an upper bound, so one write cannot carry
// megabytes of content. Text is trimmed, and required text cannot be empty.
const line = z.string().trim().min(1).max(200);
const paragraph = z.string().trim().min(1).max(2000);
const word = z.string().trim().min(1).max(40);
const list = <T extends z.ZodType>(item: T, max: number) => z.array(item).max(max);

// http(s) only: a `javascript:` URL in an href would run script on the site.
const webUrl = z.url({ protocol: /^https?$/ }).max(2000);
// An absolute URL, or a path to a file the site serves from apps/web/public.
const imageSrc = z.union([webUrl, z.string().regex(/^\/(?!\/)[\w\-./]+$/, 'a URL or a path like /images/x.png').max(500)]);
const email = z.email().max(254);

// ─── Sections ────────────────────────────────────────────────────────────────
export const SiteSchema = z.object({
  name: line,
  email,
  location: line,
});

export const HeroSchema = z.object({
  title: line,
  tagline: paragraph,
  meta: list(z.object({
    label: line,
    value: line,
  }), 10),
});

export const AboutSchema = z.object({
  label: line,
  lines: list(line, 20),
});

// No `index` fields anywhere: display numbers ('01', '02', ...) come from the
// position in the list, so reordering can never leave a stale number behind.
export const CaseStudySchema = z.object({
  label: line,
  title: line,
  tagline: paragraph,
  liveHref: webUrl,
  codeHref: webUrl,
  architecture: list(z.object({
    title: line,
    body: paragraph,
  }), 20),
  stack: list(z.object({
    group: line,
    items: list(word, 30),
  }), 20),
});

export const ProjectSchema = z.object({
  // Stable identity for the API and dashboard; unique in the database.
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'lowercase letters, digits and single hyphens').max(60),
  title: line,
  tags: list(word, 10),
  description: paragraph,
  // CSS color behind the media column, e.g. '#F0F0F0'. A color, not a Tailwind
  // class: Tailwind only generates classes it finds in source code, never ones
  // that arrive from the API.
  mediaBg: z.string().regex(/^#[0-9a-f]{6}$/i, 'a hex color like #F0F0F0'),
  // Where the card links. No href = the card is not a link (e.g. client work
  // that is not public).
  href: webUrl.optional(),
  // Projects with a case study open it in a modal instead of following `href`.
  caseStudy: CaseStudySchema.optional(),
  // No image = no screenshot yet; the card renders a built-in mockup.
  image: imageSrc.optional(),
  imageAlt: line,
});

export const ExpertiseHeadingSchema = z.object({
  label: line,
  lines: list(line, 20),
});

export const ServiceSchema = z.object({
  title: line,
  items: list(word, 30),
});

export const StorySchema = z.object({
  label: line,
  titleLines: list(line, 10),
  body: paragraph,
  image: imageSrc,
  imageAlt: line,
});

export const CtaSchema = z.object({
  line1: list(line, 5),
  scrambleWords: list(word, 20),
  ctaLabel: line,
  // A web page or an email link.
  ctaHref: z.url({ protocol: /^(https?|mailto)$/ }).max(2000),
});

export const FooterSchema = z.object({
  personal: z.object({
    location: line,
    email,
  }),
  social: list(z.object({
    label: line,
    href: webUrl,
  }), 10),
});

// Everything the site renders, in one object. This is what `GET /content`
// returns and what the site build will fetch.
export const ContentSchema = z.object({
  site: SiteSchema,
  hero: HeroSchema,
  about: AboutSchema,
  projects: list(ProjectSchema, 50),
  expertiseHeading: ExpertiseHeadingSchema,
  services: list(ServiceSchema, 20),
  story: StorySchema,
  cta: CtaSchema,
  footer: FooterSchema,
});

export type Content = z.infer<typeof ContentSchema>;
export type Site = z.infer<typeof SiteSchema>;
export type Hero = z.infer<typeof HeroSchema>;
export type About = z.infer<typeof AboutSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type CaseStudy = z.infer<typeof CaseStudySchema>;
export type ExpertiseHeading = z.infer<typeof ExpertiseHeadingSchema>;
export type Service = z.infer<typeof ServiceSchema>;
export type Story = z.infer<typeof StorySchema>;
export type Cta = z.infer<typeof CtaSchema>;
export type Footer = z.infer<typeof FooterSchema>;
