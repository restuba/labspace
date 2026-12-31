import { ContentSchema, type Content } from '@labspace/content';
import type { FieldValues } from 'react-hook-form';
import { z } from 'zod';
import type { Field, SectionName } from './sections';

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

// Lists of short strings are edited one per line.
export const linesToText = (lines: string[] | undefined) => (lines ?? []).join('\n');
export const textToLines = (text: string) => text.split('\n');
// Run when the textarea loses focus, so a stray empty line never fails validation.
export const dropEmptyLines = (lines: string[] | undefined) => (lines ?? []).filter((line) => line.trim() !== '');

// What a freshly added list item starts with.
export const emptyItem = (fields: Field[]): FieldValues => Object.fromEntries(fields.map((field) => {
  if (field.kind === 'text' || field.kind === 'textarea') return [field.name, ''];
  if (field.kind === 'group') return [field.name, emptyItem(field.fields)];
  return [field.name, []];
}));

export const pad = (n: number) => String(n).padStart(2, '0');
