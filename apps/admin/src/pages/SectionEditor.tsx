import type { Content } from '@labspace/content';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { Link, useLoaderData, useNavigate } from 'react-router';
import { api, ApiError } from '../api';
import Fields from '../components/Fields';
import {
  formPath, formSchema, fromForm, toForm,
} from '../forms';
import { SECTIONS, type SectionName } from '../sections';
import { useUnsavedChanges } from '../useUnsavedChanges';

interface Issue {
  path: string;
  message: string;
}

interface Props {
  name: SectionName;
  value: Content[SectionName];
}

function Editor({ name, value }: Props) {
  const section = SECTIONS[name];
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const form = useForm({
    // The same schema the API validates with, so most mistakes are caught
    // here, next to the field, before anything is sent.
    resolver: zodResolver(formSchema(name)),
    defaultValues: toForm(value),
    mode: 'onTouched',
  });
  const {
    handleSubmit, reset, setError, formState: { errors, isDirty, isSubmitting },
  } = form;
  useUnsavedChanges(isDirty && !isSubmitting);

  const save = handleSubmit(async (values) => {
    setSaved(false);
    try {
      await api(`/sections/${name}`, { method: 'PUT', body: fromForm(name, values) });
      // What was saved becomes the new starting point, so the form is clean.
      reset(values);
      setSaved(true);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      if (error.status === 401) {
        navigate('/login');
        return;
      }
      // Anything the API still rejects goes onto the field it belongs to.
      const issues = (error.body as { issues?: Issue[] } | undefined)?.issues;
      if (error.status === 400 && issues) {
        issues.forEach((issue) => setError(formPath(name, issue.path) || 'root', { type: 'server', message: issue.message }));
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
          <Link to="/sections" className="eyebrow text-muted transition-colors hover:text-accent">← Sections</Link>
          <h1 className="mt-4 text-4xl font-bold tracking-[-0.03em]">{section.label}</h1>
          <p className="mt-2 text-muted">{section.description}</p>
        </header>

        {errors.root?.message && (
          <p role="alert" className="border-l-2 border-accent pl-3 text-sm">{errors.root.message}</p>
        )}

        <div className="border-t border-ink pt-8">
          <Fields fields={section.fields} />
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

// Keyed by section, so moving from one section to another starts a fresh form
// (React Router keeps the same component when only the URL parameter changes).
export default function SectionEditor() {
  const { name, value } = useLoaderData<Props>();
  return <Editor key={name} name={name} value={value} />;
}
