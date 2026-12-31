import type { Content } from '@labspace/content';

export type SectionName = Exclude<keyof Content, 'projects'>;

// How one field is edited. Validation is not configured here: it comes from
// the section's schema in @labspace/content, the same one the API uses.
// 'lines' is a list of short strings, edited one per line in a textarea.
export interface SimpleField {
  kind: 'text' | 'textarea' | 'lines';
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

export type Field = SimpleField | ListField | GroupField;

interface Section {
  label: string;
  description: string;
  fields: Field[];
}

// In the order the site shows them.
export const SECTIONS: Record<SectionName, Section> = {
  site: {
    label: 'Site',
    description: 'Name, email and location used across the site.',
    fields: [
      { kind: 'text', name: 'name', label: 'Name' },
      { kind: 'text', name: 'email', label: 'Email' },
      { kind: 'text', name: 'location', label: 'Location' },
    ],
  },
  hero: {
    label: 'Hero',
    description: 'The first screen: title, tagline and the small facts beside it.',
    fields: [
      { kind: 'text', name: 'title', label: 'Title' },
      { kind: 'textarea', name: 'tagline', label: 'Tagline' },
      {
        kind: 'list',
        name: 'meta',
        label: 'Facts',
        item: 'Fact',
        fields: [
          { kind: 'text', name: 'label', label: 'Label' },
          { kind: 'text', name: 'value', label: 'Value' },
        ],
      },
    ],
  },
  about: {
    label: 'About',
    description: 'The short statement under the hero.',
    fields: [
      { kind: 'text', name: 'label', label: 'Label' },
      {
        kind: 'lines', name: 'lines', label: 'Lines', hint: 'Each line is set on its own row.',
      },
    ],
  },
  expertiseHeading: {
    label: 'Toolkit heading',
    description: 'The heading above the toolkit.',
    fields: [
      { kind: 'text', name: 'label', label: 'Label' },
      { kind: 'lines', name: 'lines', label: 'Lines' },
    ],
  },
  services: {
    label: 'Toolkit',
    description: 'The groups of tools, in the order they appear.',
    fields: [
      {
        kind: 'list',
        name: 'items',
        label: 'Groups',
        item: 'Group',
        fields: [
          { kind: 'text', name: 'title', label: 'Title' },
          { kind: 'lines', name: 'items', label: 'Tools' },
        ],
      },
    ],
  },
  story: {
    label: 'Notes',
    description: 'The notes section and its image.',
    fields: [
      { kind: 'text', name: 'label', label: 'Label' },
      { kind: 'lines', name: 'titleLines', label: 'Title lines' },
      { kind: 'textarea', name: 'body', label: 'Body' },
      {
        kind: 'text', name: 'image', label: 'Image', hint: 'A full URL, or a path like /images/x.png',
      },
      {
        kind: 'text', name: 'imageAlt', label: 'Image description', hint: 'Read aloud by screen readers.',
      },
    ],
  },
  cta: {
    label: 'Call to action',
    description: 'The closing invitation and its button.',
    fields: [
      { kind: 'lines', name: 'line1', label: 'Opening lines' },
      {
        kind: 'lines', name: 'scrambleWords', label: 'Rotating words', hint: 'Shown one after another.',
      },
      { kind: 'text', name: 'ctaLabel', label: 'Button label' },
      {
        kind: 'text', name: 'ctaHref', label: 'Button link', hint: 'https://... or mailto:...',
      },
    ],
  },
  footer: {
    label: 'Footer',
    description: 'Contact details and social links.',
    fields: [
      {
        kind: 'group',
        name: 'personal',
        label: 'Contact',
        fields: [
          { kind: 'text', name: 'location', label: 'Location' },
          { kind: 'text', name: 'email', label: 'Email' },
        ],
      },
      {
        kind: 'list',
        name: 'social',
        label: 'Social links',
        item: 'Link',
        fields: [
          { kind: 'text', name: 'label', label: 'Label' },
          {
            kind: 'text', name: 'href', label: 'URL', hint: 'A full URL starting with https://',
          },
        ],
      },
    ],
  },
};

export const SECTION_NAMES = Object.keys(SECTIONS) as SectionName[];

// Own keys only, so a URL like /sections/constructor is a 404.
export const isSectionName = (name: string): name is SectionName => Object.hasOwn(SECTIONS, name);
