// Shape of every piece of labspace content, defined once. The site renders it,
// the API will validate it, and the dashboard will edit it. Types are inferred
// from the schemas, so the two can never drift apart.
//
// ponytail: shape only, no refinements (url, min length) yet. Nothing parses
// content at runtime until the API exists, so they would go untested. Add them
// together with the API's input validation and its tests.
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

export const ProjectSchema = z.object({
  index: z.string(),
  title: z.string(),
  tags: z.array(z.string()),
  description: z.string(),
  mediaBg: z.string(),
  href: z.string(),
  // Key into the case-study map. Projects without one just link to `href`.
  caseStudy: z.string().optional(),
  // Empty string = no screenshot yet; the card renders a built-in mockup.
  image: z.string(),
  imageAlt: z.string(),
});

export const CaseStudySchema = z.object({
  label: z.string(),
  index: z.string(),
  title: z.string(),
  tagline: z.string(),
  liveHref: z.string(),
  codeHref: z.string(),
  architecture: z.array(z.object({
    index: z.string(),
    title: z.string(),
    body: z.string(),
  })),
  stack: z.array(z.object({
    group: z.string(),
    items: z.array(z.string()),
  })),
});

export const ExpertiseHeadingSchema = z.object({
  label: z.string(),
  lines: z.array(z.string()),
});

export const ServiceSchema = z.object({
  title: z.string(),
  index: z.string(),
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
