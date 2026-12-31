import { Link } from 'react-router';
import { pad } from '../forms';
import { SECTION_NAMES, SECTIONS } from '../sections';

export default function Sections() {
  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow text-accent">Edit</p>
        <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em]">Sections</h1>
      </header>
      <ol className="border-t border-ink">
        {SECTION_NAMES.map((name, i) => (
          <li key={name} className="border-b border-ink/15">
            <Link to={`/sections/${name}`} className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-4">
              <span className="swiss-num text-muted">{pad(i + 1)}</span>
              <span>
                <span className="font-medium transition-colors group-hover:text-accent">{SECTIONS[name].label}</span>
                <span className="mt-1 block text-sm text-muted">{SECTIONS[name].description}</span>
              </span>
              <span aria-hidden="true" className="text-muted transition-colors group-hover:text-accent">→</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
