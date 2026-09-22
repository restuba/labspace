// ─── SITE CONTENT ────────────────────────────────────────────────────────────
// Edit this file to update all content across the portfolio.
import cuplikanImg from './assets/images/projects/cuplikan.png';

export const site = {
  name: 'labspace',
  email: 'resbayuaji@gmail.com',
  location: 'Indonesia',
  year: '2025',
};

export const hero = {
  title: 'labspace',
  tagline: 'Frontend engineer crafting web experiences — from patient-facing apps to internal tools, shipping reliable solutions across platforms.',
  meta: [
    { label: 'Based in', value: 'Indonesia' },
    { label: 'Focus', value: 'Frontend' },
  ],
};

export const about = {
  label: 'About',
  lines: [
    'I build things for the web — from',
    'patient-facing apps to internal tools,',
    'delivering reliable and maintainable',
    'solutions across platforms.',
  ],
};

export const projects = [
  {
    index: '01',
    title: 'Tatalaku',
    tags: ['Next.js 15', 'Tiptap', 'Monorepo'],
    description: 'A Notion-like collaborative workspace built around a block-based editor. Architected as a pnpm monorepo — Next.js 15 web app, Express + MongoDB API, and Zod schemas shared across the stack.',
    infoBg: 'bg-[#F4F2ED]',
    mediaBg: 'bg-[#1A1A1A]',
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
    infoBg: 'bg-white',
    mediaBg: 'bg-[#e8e8e4]',
    image: cuplikanImg,
    imageAlt: 'Cuplikan',
    href: 'https://cuplikan-netflix.vercel.app/',
  },
  {
    index: '03',
    title: 'AlteaCare Lite',
    tags: ['Healthcare', '2022 - 2023'],
    description: 'Teleconsultation, doctor appointment, and booking lab web app built with Next.js, Tailwind, TypeScript, Redux Toolkit, and PWA.',
    infoBg: 'bg-[#E8E7E3]',
    mediaBg: 'bg-[#d5d5d0]',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'AlteaCare Lite',
    href: '#',
  },
  {
    index: '04',
    title: 'Wadhbank',
    tags: ['Digital Banking', '2022'],
    description: 'A shariah digital banking platform consisting of landing page and dashboard, built with Next.js and TypeScript.',
    infoBg: 'bg-[#D5D8DF]',
    mediaBg: 'bg-[#c5c8cf]',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Wadhbank',
    href: '#',
  },
  {
    index: '05',
    title: 'Alphaveritas',
    tags: ['Ad Tech', '2021'],
    description: 'A multiple advertisement management dashboard integrating Facebook Ads API and Twitter Ads API, built with React.js.',
    infoBg: 'bg-white',
    mediaBg: 'bg-[#eeeeee]',
    image: 'https://images.unsplash.com/photo-1621504450181-5d356f61d307?q=80&w=2000&auto=format&fit=crop',
    imageAlt: 'Alphaveritas',
    href: '#',
  },
];

export const tatalaku = {
  label: 'Case Study',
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

export type CaseStudy = typeof tatalaku;

// Keyed lookup so a project card can open its case study in the modal.
// Add future case studies here and set `caseStudy: '<key>'` on the project.
export const caseStudies: Record<string, CaseStudy> = {
  tatalaku,
};

export const expertiseHeading = {
  label: 'What I do',
  lines: ['Build, migrate,', 'and ship — across', 'platforms.'],
};

export const services = [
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

export const story = {
  label: 'My Story',
  titleLines: ['Building &', 'shipping since', 'em:2019.'],
  body: 'Started as an intern, grew into handling app migrations, legacy rewrites, and cross-platform development. I focus on delivering reliable solutions — whether it\'s a patient-facing web app, a desktop kiosk, or an internal tool used across hospital branches.',
  image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000&auto=format&fit=crop',
  imageAlt: 'Workspace',
};

export const cta = {
  line1: ["Let's build", 'something'],
  scrambleWords: ['cool', 'bold', 'fresh', 'wild', 'great'],
  ctaLabel: 'Say hello',
  ctaHref: 'mailto:resbayuaji@gmail.com',
};

export const footer = {
  personal: {
    name: 'Restu Bayu Aji',
    location: 'Indonesia',
    email: 'resbayuaji@gmail.com',
  },
  social: [
    { label: 'GitHub', href: 'https://github.com/restuba' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/restuba' },
    { label: 'Behance', href: 'https://behance.net/rbayua' },
  ],
};
