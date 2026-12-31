import type { Content, Project } from '@labspace/content';
import { useState } from 'react';
import {
  Link, useLoaderData, useNavigate, useRevalidator,
} from 'react-router';
import { api, ApiError } from '../api';
import { pad } from '../forms';

const smallButton = 'eyebrow text-muted transition-colors hover:text-accent disabled:opacity-30 disabled:hover:text-muted';

// The projects in site order. Moving one saves the new order straight away.
export default function Projects() {
  const { projects } = useLoaderData<Content>();
  const { revalidate } = useRevalidator();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (request: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await request();
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) {
        navigate('/login');
        return;
      }
      // 409: the list changed elsewhere since this page loaded.
      setError(failure instanceof ApiError && failure.status === 409
        ? 'The list changed in the meantime. It has been reloaded; try again.'
        : 'That did not work. Try again.');
    } finally {
      await revalidate();
      setBusy(false);
    }
  };

  const move = (from: number, to: number) => {
    const slugs = projects.map((project) => project.slug);
    const [moved] = slugs.splice(from, 1);
    if (moved) slugs.splice(to, 0, moved);
    return run(() => api('/projects/order', { method: 'PUT', body: { slugs } }));
  };

  const remove = (project: Project) => {
    // eslint-disable-next-line no-alert -- a native confirm is all this needs
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return undefined;
    return run(() => api(`/projects/${project.slug}`, { method: 'DELETE' }));
  };

  return (
    <div className="space-y-10">
      <header className="flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow text-accent">Edit</p>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.03em]">Projects</h1>
        </div>
        <Link
          to="/projects/new"
          className="bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          New project
        </Link>
      </header>

      {error && <p role="alert" className="border-l-2 border-accent pl-3 text-sm">{error}</p>}

      <ol className="border-t border-ink" aria-busy={busy}>
        {projects.map((project, i) => (
          <li key={project.slug} className="grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 border-b border-ink/15 py-4">
            <span className="swiss-num text-muted">{pad(i + 1)}</span>
            <Link to={`/projects/${project.slug}`} className="group">
              <span className="font-medium transition-colors group-hover:text-accent">{project.title}</span>
              <span className="ml-3 text-sm text-muted">{project.slug}</span>
            </Link>
            <span className="flex gap-4">
              <button type="button" className={smallButton} disabled={busy || i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${project.title} up`}>Up</button>
              <button type="button" className={smallButton} disabled={busy || i === projects.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${project.title} down`}>Down</button>
              <button type="button" className={smallButton} disabled={busy} onClick={() => remove(project)} aria-label={`Delete ${project.title}`}>Delete</button>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
