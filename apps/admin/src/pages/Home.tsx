import type { Content } from '@labspace/content';
import { Link, useLoaderData } from 'react-router';
import { pad } from '../forms';
import { SECTION_NAMES, SECTIONS } from '../sections';

// What is stored right now, straight from GET /content.
export default function Home() {
  const content = useLoaderData<Content>();

  return (
    <div className="space-y-16">
      <header>
        <p className="eyebrow text-accent">Overview</p>
        <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em]">Content</h1>
      </header>

      <section>
        <div className="flex items-baseline gap-3 border-b border-ink pb-3">
          <span className="swiss-num text-accent">01</span>
          <h2 className="eyebrow">Projects</h2>
          <span className="swiss-num ml-auto text-muted">{pad(content.projects.length)}</span>
        </div>
        <ol>
          {content.projects.map((project, i) => (
            <li key={project.slug} className="grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 border-b border-ink/15 py-3">
              <span className="swiss-num text-muted">{pad(i + 1)}</span>
              <Link to={`/projects/${project.slug}`} className="font-medium transition-colors hover:text-accent">{project.title}</Link>
              <span className="text-sm text-muted">{project.slug}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="flex items-baseline gap-3 border-b border-ink pb-3">
          <span className="swiss-num text-accent">02</span>
          <h2 className="eyebrow">Sections</h2>
          <span className="swiss-num ml-auto text-muted">{pad(SECTION_NAMES.length)}</span>
        </div>
        <ul className="flex flex-wrap gap-x-8 gap-y-2 pt-4 text-sm">
          {SECTION_NAMES.map((name) => (
            <li key={name}>
              <Link to={`/sections/${name}`} className="transition-colors hover:text-accent">{SECTIONS[name].label}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
