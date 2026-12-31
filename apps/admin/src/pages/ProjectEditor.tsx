import type { Project } from '@labspace/content';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import {
  Link, useLoaderData, useLocation, useNavigate,
} from 'react-router';
import { api, ApiError } from '../api';
import Fields from '../components/Fields';
import { projectFormSchema, toProjectForm } from '../forms';
import { PROJECT_FIELDS } from '../projects';
import { useUnsavedChanges } from '../useUnsavedChanges';

interface Issue {
  path: string;
  message: string;
}

// `project` is undefined for a new one.
function Editor({ project }: { project: Project | undefined }) {
  const navigate = useNavigate();
  // Set when this page was reached right after creating or renaming.
  const [saved, setSaved] = useState(Boolean((useLocation().state as { saved?: boolean } | null)?.saved));
  const form = useForm({
    resolver: zodResolver(projectFormSchema),
    defaultValues: toProjectForm(project),
    mode: 'onTouched',
  });
  const {
    handleSubmit, reset, setError, formState: { errors, isDirty, isSubmitting },
  } = form;
  const allowLeave = useUnsavedChanges(isDirty && !isSubmitting);

  const save = handleSubmit(async (values) => {
    setSaved(false);
    try {
      if (project) await api(`/projects/${project.slug}`, { method: 'PUT', body: values });
      else await api('/projects', { method: 'POST', body: values });

      // A new or renamed project lives at a new address.
      if (!project || values.slug !== project.slug) {
        allowLeave();
        navigate(`/projects/${values.slug}`, { replace: true, state: { saved: true } });
        return;
      }
      reset(toProjectForm(values as Project));
      setSaved(true);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      if (error.status === 401) {
        navigate('/login');
        return;
      }
      const issues = (error.body as { issues?: Issue[] } | undefined)?.issues;
      if (error.status === 409) {
        setError('slug', { type: 'server', message: 'Another project already uses this slug' });
      } else if (error.status === 400 && issues) {
        issues.forEach((issue) => setError(issue.path || 'root', { type: 'server', message: issue.message }));
      } else if (error.status === 404) {
        setError('root', { type: 'server', message: 'This project no longer exists. It may have been deleted elsewhere.' });
      } else {
        setError('root', { type: 'server', message: `Saving failed (${error.status}). Try again.` });
      }
    }
  });

  let status = '';
  if (isDirty) status = 'Unsaved changes';
  else if (saved) status = 'Saved';

  return (
    <FormProvider {...form}>
      <form onSubmit={save} noValidate className="space-y-10">
        <header>
          <Link to="/projects" className="eyebrow text-muted transition-colors hover:text-accent">← Projects</Link>
          <h1 className="mt-4 text-4xl font-bold tracking-[-0.03em]">{project?.title ?? 'New project'}</h1>
          <p className="mt-2 text-muted">{project ? `Shown on the site as a project card${project.caseStudy ? ' with a case study' : ''}.` : 'It will be added at the end of the list.'}</p>
        </header>

        {errors.root?.message && (
          <p role="alert" className="border-l-2 border-accent pl-3 text-sm">{errors.root.message}</p>
        )}

        <div className="border-t border-ink pt-8">
          <Fields fields={PROJECT_FIELDS} />
        </div>

        <div className="sticky bottom-0 -mx-6 flex items-center gap-5 border-t border-ink bg-paper px-6 py-4">
          <button
            type="submit"
            disabled={!isDirty || isSubmitting}
            className="bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40 disabled:hover:bg-ink"
          >
            {isSubmitting ? 'Saving…' : 'Save'}
          </button>
          <p aria-live="polite" className="text-sm text-muted">{status}</p>
        </div>
      </form>
    </FormProvider>
  );
}

// Keyed by slug, so each project (and "new") gets a fresh form.
export default function ProjectEditor() {
  const data = useLoaderData<{ project: Project } | undefined>();
  return <Editor key={data?.project.slug ?? 'new'} project={data?.project} />;
}
