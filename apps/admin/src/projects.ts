import type { Field } from './fields';

// The project form. Its validation is ProjectSchema from @labspace/content
// (see projectFormSchema in forms.ts).
export const PROJECT_FIELDS: Field[] = [
  { kind: 'text', name: 'title', label: 'Title' },
  {
    kind: 'text', name: 'slug', label: 'Slug', hint: 'Lowercase letters, digits and hyphens. It identifies the project in the API and in this dashboard.',
  },
  {
    kind: 'lines', name: 'tags', label: 'Tags', hint: 'One per line, shown beside the title.',
  },
  { kind: 'textarea', name: 'description', label: 'Description' },
  {
    kind: 'text', name: 'href', label: 'Link', hint: 'Leave empty for work without a public link: the card is then not clickable.',
  },
  {
    kind: 'text', name: 'image', label: 'Image', hint: 'A full URL, or a path like /images/x.png. Leave empty to show the built-in mockup.',
  },
  {
    kind: 'text', name: 'imageAlt', label: 'Image description', hint: 'Read aloud by screen readers.',
  },
  {
    kind: 'color', name: 'mediaBg', label: 'Media background', hint: 'Behind the image or mockup on the card.',
  },
  {
    kind: 'optional',
    name: 'caseStudy',
    label: 'Has a case study',
    fields: [
      { kind: 'text', name: 'label', label: 'Label' },
      { kind: 'text', name: 'title', label: 'Title' },
      { kind: 'textarea', name: 'tagline', label: 'Tagline' },
      { kind: 'text', name: 'liveHref', label: 'Live link' },
      { kind: 'text', name: 'codeHref', label: 'Code link' },
      {
        kind: 'list',
        name: 'architecture',
        label: 'Architecture',
        item: 'Point',
        fields: [
          { kind: 'text', name: 'title', label: 'Title' },
          { kind: 'textarea', name: 'body', label: 'Body' },
        ],
      },
      {
        kind: 'list',
        name: 'stack',
        label: 'Stack',
        item: 'Group',
        fields: [
          { kind: 'text', name: 'group', label: 'Group' },
          { kind: 'lines', name: 'items', label: 'Tools' },
        ],
      },
    ],
  },
];

// Starting values for a new project. Empty text fields are left for the
// author; the color matches the other cards.
export const NEW_PROJECT = {
  title: '',
  slug: '',
  tags: [],
  description: '',
  href: '',
  image: '',
  imageAlt: '',
  mediaBg: '#F0F0F0',
};
