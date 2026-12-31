import { seed } from '@labspace/content/seed';
import { describe, expect, it } from 'vitest';
import {
  dropEmptyLines, emptyItem, formPath, formSchema, fromForm, linesToText, projectFormSchema, textToLines, toForm, toProjectForm,
} from './forms';
import { PROJECT_FIELDS } from './projects';
import { SECTIONS } from './sections';

describe('lines', () => {
  it('round-trips a list through the textarea text', () => {
    expect(textToLines(linesToText(['Build,', 'and rebuild']))).toEqual(['Build,', 'and rebuild']);
  });

  it('drops empty lines only when asked (on blur), so typing a newline still works', () => {
    expect(textToLines('a\n\n')).toEqual(['a', '', '']);
    expect(dropEmptyLines(['a', ' ', '', 'b'])).toEqual(['a', 'b']);
  });
});

describe('services, the one list section', () => {
  it('wraps and unwraps the list for the form', () => {
    expect(fromForm('services', toForm(seed.services))).toEqual(seed.services);
    expect(fromForm('hero', toForm(seed.hero))).toEqual(seed.hero);
  });

  it('maps API error paths onto form paths', () => {
    expect(formPath('services', '0.title')).toBe('items.0.title');
    expect(formPath('services', '')).toBe('items');
    expect(formPath('hero', 'meta.0.value')).toBe('meta.0.value');
  });

  it('validates form values with the same schema as the API', () => {
    expect(formSchema('services').safeParse({ items: seed.services }).success).toBe(true);
    expect(formSchema('hero').safeParse({ ...seed.hero, title: ' ' }).success).toBe(false);
  });
});

describe('project form', () => {
  it('accepts every seed project as loaded into the form, and leaves empty links out', () => {
    const parsed = seed.projects.map((project) => projectFormSchema.safeParse(toProjectForm(project)));

    expect(parsed.every((result) => result.success)).toBe(true);
    const alteacare = parsed[2]?.data;
    expect(alteacare && 'href' in alteacare ? alteacare.href : undefined).toBeUndefined();
  });

  it('reserves the slugs that URLs already use', () => {
    const [tatalaku] = seed.projects;
    const paths = ['new', 'order'].map((slug) => projectFormSchema.safeParse(toProjectForm({ ...tatalaku, slug })).error?.issues[0]?.path.join('.'));

    expect(paths).toEqual(['slug', 'slug']);
  });

  it('only names fields that exist on a project with a case study', () => {
    const [tatalaku] = seed.projects;
    const form = toProjectForm(tatalaku);
    const missing = PROJECT_FIELDS.filter((field) => !(field.name in form)).map((field) => field.name);
    expect(missing).toEqual([]);
  });
});

describe('config', () => {
  it('starts a new list item with every field empty', () => {
    const [groups] = SECTIONS.services.fields;
    expect(groups?.kind === 'list' && emptyItem(groups.fields)).toEqual({ title: '', items: [] });
    // Optional parts start absent; colors start black.
    expect(emptyItem([
      { kind: 'color', name: 'bg', label: 'Background' },
      {
        kind: 'optional', name: 'extra', label: 'Extra', fields: [],
      },
    ])).toEqual({ bg: '#000000' });
  });

  it('only names fields that exist in the seed content', () => {
    const missing = Object.entries(SECTIONS).flatMap(([name, section]) => {
      const value = toForm(seed[name as keyof typeof SECTIONS]);
      return section.fields.filter((field) => !(field.name in value)).map((field) => `${name}.${field.name}`);
    });
    expect(missing).toEqual([]);
  });
});
