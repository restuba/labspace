// Site content. For now it comes from the seed in @labspace/content. In step 6
// the build fetches it from the API instead, and only this file changes.
import { seed } from '@labspace/content/seed';

export type { CaseStudy, Project } from '@labspace/content';

export const {
  site, hero, about, projects, expertiseHeading, services, story, cta, footer,
} = seed;
