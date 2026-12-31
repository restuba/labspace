import type { Content } from '@labspace/content';
import { useLoaderData } from 'react-router';

const pad = (n: number) => String(n).padStart(2, '0');

// What is stored right now, straight from GET /content.
export default function Home() {
  const content = useLoaderData<Content>();
  const sections = Object.keys(content).filter((name) => name !== 'projects');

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
              <span className="font-medium">{project.title}</span>
              <span className="text-sm text-muted">{project.slug}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="flex items-baseline gap-3 border-b border-ink pb-3">
          <span className="swiss-num text-accent">02</span>
          <h2 className="eyebrow">Sections</h2>
          <span className="swiss-num ml-auto text-muted">{pad(sections.length)}</span>
        </div>
        <ul className="flex flex-wrap gap-x-8 gap-y-2 pt-4 text-sm">
          {sections.map((name) => <li key={name}>{name}</li>)}
        </ul>
      </section>
    </div>
  );
}
