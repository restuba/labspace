// Shape of every piece of labspace content, defined once. The site renders it,
// the API will validate it, and the dashboard will edit it. Types are inferred
// from the schemas, so the two can never drift apart.
//
// ponytail: shape only, no refinements (url, min length) yet. They belong with
// the write endpoints (step 4d), where input is untrusted, and their tests.
import { z } from 'zod';

export const SiteSchema = z.object({
  name: z.string(),
  email: z.string(),
  location: z.string(),
});

export const HeroSchema = z.object({
  title: z.string(),
  tagline: z.string(),
  meta: z.array(z.object({
    label: z.string(),
    value: z.string(),
  })),
});

export const AboutSchema = z.object({
  label: z.string(),
  lines: z.array(z.string()),
});

// No `index` fields anywhere: display numbers ('01', '02', ...) come from the
// position in the list, so reordering can never leave a stale number behind.
export const CaseStudySchema = z.object({
  label: z.string(),
  title: z.string(),
  tagline: z.string(),
  liveHref: z.string(),
  codeHref: z.string(),
  architecture: z.array(z.object({
    title: z.string(),
    body: z.string(),
  })),
  stack: z.array(z.object({
    group: z.string(),
    items: z.array(z.string()),
  })),
});

export const ProjectSchema = z.object({
  // Stable identity for the API and dashboard; unique in the database.
  slug: z.string(),
  title: z.string(),
  tags: z.array(z.string()),
  description: z.string(),
  // CSS color behind the media column, e.g. '#F0F0F0'. A color, not a Tailwind
  // class: Tailwind only generates classes it finds in source code, never ones
  // that arrive from the API.
  mediaBg: z.string(),
  // Where the card links. No href = the card is not a link (e.g. client work
  // that is not public).
  href: z.string().optional(),
  // Projects with a case study open it in a modal instead of following `href`.
  caseStudy: CaseStudySchema.optional(),
  // No image = no screenshot yet; the card renders a built-in mockup.
  image: z.string().optional(),
  imageAlt: z.string(),
});

export const ExpertiseHeadingSchema = z.object({
  label: z.string(),
  lines: z.array(z.string()),
});

export const ServiceSchema = z.object({
  title: z.string(),
  items: z.array(z.string()),
});

export const StorySchema = z.object({
  label: z.string(),
  titleLines: z.array(z.string()),
  body: z.string(),
  image: z.string(),
  imageAlt: z.string(),
});

export const CtaSchema = z.object({
  line1: z.array(z.string()),
  scrambleWords: z.array(z.string()),
  ctaLabel: z.string(),
  ctaHref: z.string(),
});

export const FooterSchema = z.object({
  personal: z.object({
    location: z.string(),
    email: z.string(),
  }),
  social: z.array(z.object({
    label: z.string(),
    href: z.string(),
  })),
});

// Everything the site renders, in one object. This is what `GET /content`
// returns and what the site build will fetch.
export const ContentSchema = z.object({
  site: SiteSchema,
  hero: HeroSchema,
  about: AboutSchema,
  projects: z.array(ProjectSchema),
  expertiseHeading: ExpertiseHeadingSchema,
  services: z.array(ServiceSchema),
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
