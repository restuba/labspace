// How one field is edited. Validation is not configured here: it comes from
// the Zod schemas in @labspace/content, the same ones the API uses.

// 'lines' is a list of short strings, edited one per line in a textarea.
// 'color' is a CSS hex color, picked with the browser's color input.
export interface SimpleField {
  kind: 'text' | 'textarea' | 'lines' | 'color';
  name: string;
  label: string;
  hint?: string;
}

// A list of objects; each item gets its own fields and can be moved or removed.
export interface ListField {
  kind: 'list';
  name: string;
  label: string;
  item: string;
  fields: Field[];
}

// A nested object.
export interface GroupField {
  kind: 'group';
  name: string;
  label: string;
  fields: Field[];
}

// A nested object that may be absent (a project's case study), switched on
// and off with a checkbox.
export interface OptionalField {
  kind: 'optional';
  name: string;
  label: string;
  fields: Field[];
}

export type Field = SimpleField | ListField | GroupField | OptionalField;
