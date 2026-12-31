import { useRef, type ReactNode } from 'react';
import {
  Controller, get, useFieldArray, useFormContext,
} from 'react-hook-form';
import type {
  Field, ListField as ListSpec, OptionalField as OptionalSpec, SimpleField,
} from '../fields';
import {
  dropEmptyLines, emptyItem, linesToText, pad, textToLines,
} from '../forms';

// Renders the fields of a section (or of one list item) from its config.

interface Props {
  field: SimpleField;
  path: string;
}

// The shape React Hook Form gives errors: a message on the field itself, a
// `root` message for list-level errors, and children keyed by list index.
interface ErrorNode {
  message?: unknown;
  root?: { message?: unknown };
  [key: string]: unknown;
}

const inputClass = 'mt-2 block w-full border-0 border-b-2 border-ink/20 bg-transparent px-0 py-2 outline-none transition-colors focus:border-accent aria-[invalid=true]:border-accent';
const smallButton = 'eyebrow text-muted transition-colors hover:text-accent disabled:opacity-30 disabled:hover:text-muted';

const useInvalid = (path: string) => {
  const { formState: { errors } } = useFormContext();
  return Boolean(get(errors, path));
};

// The hint and the error messages under a field, linked to it with
// aria-describedby so screen readers announce them. `row` labels the
// messages of a lines field per line ("Line 3: Required").
function Note({ path, hint = '', row = '' }: { path: string; hint?: string; row?: string }) {
  const { formState: { errors } } = useFormContext();
  const error = get<typeof errors, ErrorNode | undefined>(errors, path);
  const messages: string[] = [];
  if (error?.message) messages.push(String(error.message));
  if (error?.root?.message) messages.push(String(error.root.message));
  if (row && error) {
    Object.entries(error).forEach(([key, child]) => {
      const message = (child as { message?: string } | undefined)?.message;
      if (/^\d+$/.test(key) && message) messages.push(`${row} ${Number(key) + 1}: ${message}`);
    });
  }

  return (
    <div id={`${path}-note`}>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {messages.map((message) => <p key={message} className="mt-1 text-sm text-accent">{message}</p>)}
    </div>
  );
}

function TextField({ field, path }: Props) {
  const { register } = useFormContext();
  return (
    <div>
      <label htmlFor={path} className="block">
        <span className="eyebrow text-muted">{field.label}</span>
        <input id={path} aria-invalid={useInvalid(path)} aria-describedby={`${path}-note`} {...register(path)} className={inputClass} />
      </label>
      <Note path={path} hint={field.hint} />
    </div>
  );
}

function TextAreaField({ field, path }: Props) {
  const { register } = useFormContext();
  return (
    <div>
      <label htmlFor={path} className="block">
        <span className="eyebrow text-muted">{field.label}</span>
        <textarea id={path} rows={4} aria-invalid={useInvalid(path)} aria-describedby={`${path}-note`} {...register(path)} className={`${inputClass} resize-y leading-relaxed`} />
      </label>
      <Note path={path} hint={field.hint} />
    </div>
  );
}

function LinesField({ field, path }: Props) {
  const { control } = useFormContext();
  const invalid = useInvalid(path);
  return (
    <div>
      <Controller
        name={path}
        control={control}
        render={({ field: input }) => (
          <label htmlFor={path} className="block">
            <span className="eyebrow text-muted">{field.label}</span>
            <textarea
              id={path}
              ref={input.ref}
              rows={Math.max(2, (input.value?.length ?? 0) + 1)}
              value={linesToText(input.value)}
              onChange={(event) => input.onChange(textToLines(event.target.value))}
              onBlur={() => {
                input.onChange(dropEmptyLines(input.value));
                input.onBlur();
              }}
              aria-invalid={invalid}
              aria-describedby={`${path}-note`}
              className={`${inputClass} resize-y leading-relaxed`}
            />
          </label>
        )}
      />
      <Note path={path} hint={field.hint ?? 'One per line.'} row="Line" />
    </div>
  );
}

function ColorField({ field, path }: Props) {
  const { register, watch } = useFormContext();
  const value = watch(path) as string | undefined;
  return (
    <div>
      <label htmlFor={path} className="block">
        <span className="eyebrow text-muted">{field.label}</span>
        <span className="mt-2 flex items-center gap-3">
          <input
            id={path}
            type="color"
            aria-invalid={useInvalid(path)}
            aria-describedby={`${path}-note`}
            {...register(path)}
            className="h-10 w-16 cursor-pointer border border-ink/20 bg-transparent p-0"
          />
          <span className="swiss-num text-sm text-muted">{value?.toUpperCase()}</span>
        </span>
      </label>
      <Note path={path} hint={field.hint} />
    </div>
  );
}

interface OptionalProps {
  field: OptionalSpec;
  path: string;
  renderFields: (prefix: string) => ReactNode;
}

// A checkbox that adds or removes a nested object. Unticking keeps what was
// typed, so ticking again brings it back instead of starting over.
function OptionalField({ field, path, renderFields }: OptionalProps) {
  const { getValues, setValue, watch } = useFormContext();
  const present = watch(path) !== undefined;
  const kept = useRef<unknown>(undefined);

  const toggle = (on: boolean) => {
    if (!on) kept.current = getValues(path);
    setValue(path, on ? (kept.current ?? emptyItem(field.fields)) : undefined, { shouldDirty: true });
  };

  return (
    <fieldset className="space-y-8 border-t border-ink/15 pt-6">
      <legend className="sr-only">{field.label}</legend>
      <label htmlFor={path} className="flex items-center gap-3">
        <input id={path} type="checkbox" checked={present} onChange={(event) => toggle(event.target.checked)} className="h-4 w-4 accent-accent" />
        <span className="eyebrow">{field.label}</span>
      </label>
      {present && renderFields(path)}
    </fieldset>
  );
}

interface ListProps {
  field: ListSpec;
  path: string;
  renderItem: (itemPath: string) => ReactNode;
}

function ListField({ field, path, renderItem }: ListProps) {
  const { control } = useFormContext();
  const {
    fields: rows, append, remove, move,
  } = useFieldArray({ control, name: path });
  const item = field.item.toLowerCase();

  return (
    <fieldset className="space-y-5">
      <legend className="eyebrow text-muted">{field.label}</legend>
      {rows.map((row, i) => (
        <div key={row.id} className="border-l-2 border-ink/15 pl-5">
          <div className="flex items-baseline gap-3 pb-1">
            <span className="swiss-num text-muted">{pad(i + 1)}</span>
            <span className="eyebrow">{field.item}</span>
            <div className="ml-auto flex gap-4">
              <button type="button" className={smallButton} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${item} ${i + 1} up`}>Up</button>
              <button type="button" className={smallButton} disabled={i === rows.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${item} ${i + 1} down`}>Down</button>
              <button type="button" className={smallButton} onClick={() => remove(i)} aria-label={`Remove ${item} ${i + 1}`}>Remove</button>
            </div>
          </div>
          {renderItem(`${path}.${i}`)}
        </div>
      ))}
      <button type="button" className={smallButton} onClick={() => append(emptyItem(field.fields))}>
        {`+ Add ${item}`}
      </button>
      <Note path={path} />
    </fieldset>
  );
}

export default function Fields({ fields, prefix = '' }: { fields: Field[]; prefix?: string }) {
  return (
    <div className="space-y-8">
      {fields.map((field) => {
        const path = prefix ? `${prefix}.${field.name}` : field.name;
        switch (field.kind) {
          case 'text':
            return <TextField key={path} field={field} path={path} />;
          case 'textarea':
            return <TextAreaField key={path} field={field} path={path} />;
          case 'lines':
            return <LinesField key={path} field={field} path={path} />;
          case 'color':
            return <ColorField key={path} field={field} path={path} />;
          case 'optional':
            return (
              <OptionalField
                key={path}
                field={field}
                path={path}
                renderFields={(nested) => <Fields fields={field.fields} prefix={nested} />}
              />
            );
          case 'list':
            return (
              <ListField
                key={path}
                field={field}
                path={path}
                renderItem={(itemPath) => <Fields fields={field.fields} prefix={itemPath} />}
              />
            );
          case 'group':
            return (
              <fieldset key={path} className="space-y-6">
                <legend className="eyebrow text-muted">{field.label}</legend>
                <Fields fields={field.fields} prefix={path} />
              </fieldset>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
