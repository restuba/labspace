// ─── SITE CONTENT ────────────────────────────────────────────────────────────
// Edit this file to update all content across the portfolio. Each export is
// typed by its schema in @labspace/content, so `tsc` fails if the shape drifts.
import type {
  About, CaseStudy, Cta, ExpertiseHeading, Footer, Hero, Project, Service, Site, Story,
} from '@labspace/content';
import cuplikanImg from './assets/images/projects/cuplikan.png';

export const site: Site = {
  name: 'labspace',
  email: 'resbayuaji@gmail.com',
  location: 'Indonesia',
};

export const hero: Hero = {
  title: 'labspace',
  tagline: 'A playground for ideas — where they get built, broken, and rebuilt. Experiments in interface, motion, and architecture.',
  meta: [
    { label: 'Type', value: 'Playground' },
    { label: 'Field', value: 'Open-ended' },
  ],
};

export const about: About = {
  label: 'Manifesto',
  lines: [
    'A space for experiments — not',
    'a résumé. Things get built here to',
    'learn how they break, then rebuilt',
    'until they hold.',
  ],
};

export const projects: Project[] = [
  {
    index: '01',
    title: 'Tatalaku',
    tags: ['Next.js 15', 'Tiptap', 'Monorepo'],
    description: 'A Notion-like collaborative workspace built around a block-based editor. Architected as a pnpm monorepo — Next.js 15 web app, Express + MongoDB API, and Zod schemas shared across the stack.',
    mediaBg: 'bg-[#F0F0F0]',
    // Opening this card expands into a full case-study modal (see ProjectModal).
    // `caseStudy` keys into the `caseStudies` map below. The href is only a
    // no-JS fallback — the click handler preventDefaults and opens the modal.
    href: 'https://tatalaku.up.railway.app/login',
    caseStudy: 'tatalaku',
    // ponytail: no product screenshot yet — the card renders the built-in
    // <EditorMockup/>. Drop a real image path here to override later.
    image: '',
    imageAlt: 'Tatalaku',
  },
  {
    index: '02',
    title: 'Cuplikan',
    tags: ['React.js', 'Tailwind', 'TMDB API'],
    description: 'A web application built with React.js and Tailwind CSS, utilizing the public API from api.themoviedb.org to display movie and TV show data.',
    mediaBg: 'bg-[#F0F0F0]',
    image: cuplikanImg,
    imageAlt: 'Cuplikan',
    href: 'https://cuplikan-netflix.vercel.app/',
  },
  {
    index: '03',
    title: 'AlteaCare Lite',
    tags: ['Healthcare', '2022 - 2023'],
    description: 'Teleconsultation, doctor appointment, and booking lab web app built with Next.js, Tailwind, TypeScript, Redux Toolkit, and PWA.',
    mediaBg: 'bg-[#F0F0F0]',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'AlteaCare Lite',
    href: '#',
  },
  {
    index: '04',
    title: 'Wadhbank',
    tags: ['Digital Banking', '2022'],
    description: 'A shariah digital banking platform consisting of landing page and dashboard, built with Next.js and TypeScript.',
    mediaBg: 'bg-[#F0F0F0]',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Wadhbank',
    href: '#',
  },
  {
    index: '05',
    title: 'Alphaveritas',
    tags: ['Ad Tech', '2021'],
    description: 'A multiple advertisement management dashboard integrating Facebook Ads API and Twitter Ads API, built with React.js.',
    mediaBg: 'bg-[#F0F0F0]',
    image: 'https://images.unsplash.com/photo-1621504450181-5d356f61d307?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Alphaveritas',
    href: '#',
  },
];

export const tatalaku: CaseStudy = {
  label: 'Teardown',
  index: '01',
  title: 'Tatalaku',
  tagline: 'A Notion-like workspace where every paragraph, heading, and list is a block you can rearrange.',
  liveHref: 'https://tatalaku.up.railway.app/login',
  codeHref: 'https://github.com/restuba',
  // Architecture story — the reason this one is a case study, not just a card.
  architecture: [
    {
      index: '(01)',
      title: 'Monorepo, one source of truth',
      body: 'pnpm workspaces tie a Next.js 15 web app and an Express + MongoDB API together. Domain types live once in a shared package as Zod schemas, so the same validation guards both the client form and the server route.',
    },
    {
      index: '(02)',
      title: 'A block editor with Tiptap',
      body: 'The writing surface is built on Tiptap — content is modelled as blocks rather than a flat string, so headings, lists, and paragraphs can be reordered and restyled without losing state.',
    },
    {
      index: '(03)',
      title: 'Auth that stays out of the way',
      body: 'JWT access tokens pair with a refresh token kept in an httpOnly cookie, and a Next.js middleware gates the workspace routes — sessions persist across reloads without exposing tokens to scripts.',
    },
  ],
  stack: [
    { group: 'Web', items: ['Next.js 15', 'React 19', 'Tailwind', 'Zustand', 'Tiptap'] },
    { group: 'API', items: ['Express', 'MongoDB', 'Mongoose', 'JWT'] },
    { group: 'Shared', items: ['TypeScript', 'Zod'] },
    { group: 'Tooling', items: ['pnpm', 'ESLint', 'Vitest', 'Husky'] },
  ],
};

export type { CaseStudy };

// Keyed lookup so a project card can open its case study in the modal.
// Add future case studies here and set `caseStudy: '<key>'` on the project.
export const caseStudies: Record<string, CaseStudy> = {
  tatalaku,
};

export const expertiseHeading: ExpertiseHeading = {
  label: 'Toolkit',
  lines: ['Build, break,', 'and rebuild — until', 'it holds.'],
};

export const services: Service[] = [
  {
    title: 'Core',
    index: '(01)',
    items: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Nuxt.js', 'React Native'],
  },
  {
    title: 'State & API',
    index: '(02)',
    items: ['Redux', 'Context API', 'REST API', 'GraphQL'],
  },
  {
    title: 'Styling',
    index: '(03)',
    items: ['Tailwind', 'Styled Components', 'SCSS/SASS', 'MaterialUI', 'Ant Design'],
  },
  {
    title: 'Tools',
    index: '(04)',
    items: ['Git', 'Turborepo', 'Electron.js', 'PWA'],
  },
];

export const story: Story = {
  label: 'Notes',
  titleLines: ['Tinkering,', 'testing, and', 'shipping.'],
  body: 'This is where techniques get tested before they earn their place in real work — animation, architecture, editor internals, cross-platform builds. Some experiments ship. Most just teach a lesson and get archived. All of them start here.',
  image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000&auto=format&fit=crop',
  imageAlt: 'Workspace',
};

export const cta: Cta = {
  line1: ['Got an', 'idea worth'],
  scrambleWords: ['breaking', 'testing', 'building', 'trying', 'shipping'],
  ctaLabel: 'Start a thread',
  ctaHref: 'mailto:resbayuaji@gmail.com',
};

export const footer: Footer = {
  personal: {
    location: 'Indonesia',
    email: 'resbayuaji@gmail.com',
  },
  social: [
    { label: 'GitHub', href: 'https://github.com/restuba' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/restuba' },
    { label: 'Behance', href: 'https://behance.net/rbayua' },
  ],
};
