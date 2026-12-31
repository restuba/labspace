import {
  ContentSchema, ProjectSchema, type Content, type Project,
} from '@labspace/content';
import type { FieldValues } from 'react-hook-form';
import { z } from 'zod';
import type { Field } from './fields';
import { NEW_PROJECT } from './projects';
import type { SectionName } from './sections';

const sectionSchemas = ContentSchema.omit({ projects: true }).shape;

// A form always edits an object, but services is a list. Its form wraps the
// list as { items: [...] }, and these helpers translate both ways.
export const toForm = (value: Content[SectionName]): FieldValues => (
  Array.isArray(value) ? { items: value } : value
);

export const fromForm = (name: SectionName, values: FieldValues): unknown => (
  name === 'services' ? values.items : values
);

export const formSchema = (name: SectionName) => (
  (name === 'services' ? z.object({ items: sectionSchemas.services }) : sectionSchemas[name]) as z.ZodType<FieldValues, FieldValues>
);

// The API reports paths relative to the section ('0.title'); the form's are
// relative to the form object ('items.0.title').
export const formPath = (name: SectionName, path: string) => {
  if (name !== 'services') return path;
  return path ? `items.${path}` : 'items';
};

// ─── Projects ────────────────────────────────────────────────────────────────

// An empty input gives '', but an optional link or image must be left out.
const emptyAsAbsent = <T extends z.ZodType>(schema: T) => z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  schema,
);

// Taken by URLs: the dashboard's /projects/new and the API's /projects/order.
const RESERVED_SLUGS = new Set(['new', 'order']);

export const projectFormSchema = ProjectSchema.extend({
  href: emptyAsAbsent(ProjectSchema.shape.href),
  image: emptyAsAbsent(ProjectSchema.shape.image),
}).refine((project) => !RESERVED_SLUGS.has(project.slug), {
  path: ['slug'],
  message: 'This slug is reserved, pick another',
}) as z.ZodType<FieldValues, FieldValues>;

// Inputs need strings, so an absent link or image shows as an empty field.
export const toProjectForm = (project?: Project): FieldValues => ({
  ...NEW_PROJECT,
  ...project,
  href: project?.href ?? '',
  image: project?.image ?? '',
});

// ─── Field helpers ───────────────────────────────────────────────────────────

// Lists of short strings are edited one per line.
export const linesToText = (lines: string[] | undefined) => (lines ?? []).join('\n');
export const textToLines = (text: string) => text.split('\n');
// Run when the textarea loses focus, so a stray empty line never fails validation.
export const dropEmptyLines = (lines: string[] | undefined) => (lines ?? []).filter((line) => line.trim() !== '');

// What a freshly added list item starts with. Optional parts start absent.
export const emptyItem = (fields: Field[]): FieldValues => Object.fromEntries(fields.flatMap((field): [string, unknown][] => {
  if (field.kind === 'optional') return [];
  if (field.kind === 'text' || field.kind === 'textarea') return [[field.name, '']];
  if (field.kind === 'color') return [[field.name, '#000000']];
  if (field.kind === 'group') return [[field.name, emptyItem(field.fields)]];
  return [[field.name, []]];
}));

export const pad = (n: number) => String(n).padStart(2, '0');
