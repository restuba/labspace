// ─── SITE CONTENT ────────────────────────────────────────────────────────────
// The initial labspace content. The API seeds its database from `seed` below
// (`pnpm --filter @labspace/api seed`), and the site reads it directly until
// its build fetches content from the API (step 6). Every section is typed by
// its schema, so `tsc` fails if the shape drifts.
import type {
  About, CaseStudy, Content, Cta, ExpertiseHeading, Footer, Hero, Project, Service, Site, Story,
} from './index.ts';

const site: Site = {
  name: 'labspace',
  email: 'resbayuaji@gmail.com',
  location: 'Indonesia',
};

const hero: Hero = {
  title: 'labspace',
  tagline: 'A playground for ideas — where they get built, broken, and rebuilt. Experiments in interface, motion, and architecture.',
  meta: [
    { label: 'Type', value: 'Playground' },
    { label: 'Field', value: 'Open-ended' },
  ],
};

const about: About = {
  label: 'Manifesto',
  lines: [
    'A space for experiments — not',
    'a résumé. Things get built here to',
    'learn how they break, then rebuilt',
    'until they hold.',
  ],
};

// Architecture teardown shown in a modal when the Tatalaku card is opened.
const tatalaku: CaseStudy = {
  label: 'Teardown',
  title: 'Tatalaku',
  tagline: 'A Notion-like workspace where every paragraph, heading, and list is a block you can rearrange.',
  liveHref: 'https://tatalaku.up.railway.app/login',
  codeHref: 'https://github.com/restuba',
  // Architecture story — the reason this one is a case study, not just a card.
  architecture: [
    {
      title: 'Monorepo, one source of truth',
      body: 'pnpm workspaces tie a Next.js 15 web app and an Express + MongoDB API together. Domain types live once in a shared package as Zod schemas, so the same validation guards both the client form and the server route.',
    },
    {
      title: 'A block editor with Tiptap',
      body: 'The writing surface is built on Tiptap — content is modelled as blocks rather than a flat string, so headings, lists, and paragraphs can be reordered and restyled without losing state.',
    },
    {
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

const projects: Project[] = [
  {
    slug: 'tatalaku',
    title: 'Tatalaku',
    tags: ['Next.js 15', 'Tiptap', 'Monorepo'],
    description: 'A Notion-like collaborative workspace built around a block-based editor. Architected as a pnpm monorepo — Next.js 15 web app, Express + MongoDB API, and Zod schemas shared across the stack.',
    mediaBg: '#F0F0F0',
    // Opening this card expands into the case-study modal (see ProjectModal).
    // The href is only a no-JS fallback — the click handler preventDefaults
    // and opens the modal.
    href: 'https://tatalaku.up.railway.app/login',
    caseStudy: tatalaku,
    // No product screenshot yet, so no `image`: the card renders the built-in
    // <EditorMockup/>. Add an image path here to override it later.
    imageAlt: 'Tatalaku',
  },
  {
    slug: 'cuplikan',
    title: 'Cuplikan',
    tags: ['React.js', 'Tailwind', 'TMDB API'],
    description: 'A web application built with React.js and Tailwind CSS, utilizing the public API from api.themoviedb.org to display movie and TV show data.',
    mediaBg: '#F0F0F0',
    // Served from apps/web/public, so the path works for the site and the API.
    image: '/images/projects/cuplikan.png',
    imageAlt: 'Cuplikan',
    href: 'https://cuplikan-netflix.vercel.app/',
  },
  {
    // Client work without a public link: no `href`, so the card is not a link.
    slug: 'alteacare-lite',
    title: 'AlteaCare Lite',
    tags: ['Healthcare', '2022 - 2023'],
    description: 'Teleconsultation, doctor appointment, and booking lab web app built with Next.js, Tailwind, TypeScript, Redux Toolkit, and PWA.',
    mediaBg: '#F0F0F0',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'AlteaCare Lite',
  },
  {
    slug: 'wadhbank',
    title: 'Wadhbank',
    tags: ['Digital Banking', '2022'],
    description: 'A shariah digital banking platform consisting of landing page and dashboard, built with Next.js and TypeScript.',
    mediaBg: '#F0F0F0',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Wadhbank',
  },
  {
    slug: 'alphaveritas',
    title: 'Alphaveritas',
    tags: ['Ad Tech', '2021'],
    description: 'A multiple advertisement management dashboard integrating Facebook Ads API and Twitter Ads API, built with React.js.',
    mediaBg: '#F0F0F0',
    image: 'https://images.unsplash.com/photo-1621504450181-5d356f61d307?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Alphaveritas',
  },
];

const expertiseHeading: ExpertiseHeading = {
  label: 'Toolkit',
  lines: ['Build, break,', 'and rebuild — until', 'it holds.'],
};

const services: Service[] = [
  {
    title: 'Core',
    items: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Nuxt.js', 'React Native'],
  },
  {
    title: 'State & API',
    items: ['Redux', 'Context API', 'REST API', 'GraphQL'],
  },
  {
    title: 'Styling',
    items: ['Tailwind', 'Styled Components', 'SCSS/SASS', 'MaterialUI', 'Ant Design'],
  },
  {
    title: 'Tools',
    items: ['Git', 'Turborepo', 'Electron.js', 'PWA'],
  },
];

const story: Story = {
  label: 'Notes',
  titleLines: ['Tinkering,', 'testing, and', 'shipping.'],
  body: 'This is where techniques get tested before they earn their place in real work — animation, architecture, editor internals, cross-platform builds. Some experiments ship. Most just teach a lesson and get archived. All of them start here.',
  image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000&auto=format&fit=crop',
  imageAlt: 'Workspace',
};

const cta: Cta = {
  line1: ['Got an', 'idea worth'],
  scrambleWords: ['breaking', 'testing', 'building', 'trying', 'shipping'],
  ctaLabel: 'Start a thread',
  ctaHref: 'mailto:resbayuaji@gmail.com',
};

const footer: Footer = {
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

export const seed: Content = {
  site,
  hero,
  about,
  projects,
  expertiseHeading,
  services,
  story,
  cta,
  footer,
};
