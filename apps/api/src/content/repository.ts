import { ContentSchema, type Content, type Project } from '@labspace/content';
import type { Db } from 'mongodb';

// How content is stored is not the API contract (`Content`):
// - `sections`: one document per section, `_id` is the section name. Services
//   are edited as one list, so they are a section too, stored as
//   `{ items: [...] }` because a MongoDB document cannot be an array. One
//   document per section keeps every save atomic.
// - `projects`: one document per project, because projects are edited one at
//   a time. `order` keeps the display order.
// This module is the only place that knows both shapes.

export type SectionName = Exclude<keyof Content, 'projects'>;

interface SectionDoc {
  _id: SectionName;
  [field: string]: unknown;
}

type ProjectDoc = Project & { order: number };

const toSectionDoc = (value: Content[SectionName]) => (Array.isArray(value) ? { items: value } : value);

export const createContentRepository = (db: Db) => {
  const sections = db.collection<SectionDoc>('sections');
  const projects = db.collection<ProjectDoc>('projects');

  const replaceSection = async (name: SectionName, value: Content[SectionName]) => {
    await sections.replaceOne({ _id: name }, toSectionDoc(value), { upsert: true });
  };

  return {
    // Idempotent: MongoDB skips an index that already exists.
    ensureIndexes: async () => {
      await projects.createIndex({ slug: 1 }, { unique: true });
    },

    getContent: async (): Promise<Content> => {
      const [sectionDocs, projectList] = await Promise.all([
        sections.find().toArray(),
        projects.find({}, { projection: { _id: 0, order: 0 }, sort: { order: 1 } }).toArray(),
      ]);
      const stored = Object.fromEntries(sectionDocs.map(({ _id, ...fields }) => [_id, fields]));
      // Validate what comes out of the database before it leaves the API. This
      // also drops any stored field the contract does not know about.
      return ContentSchema.parse({ ...stored, services: stored.services?.items, projects: projectList });
    },

    // ponytail: not atomic (delete, then insert), because transactions need a
    // replica set. Fine for seeding; the write endpoints change one document
    // at a time instead.
    replaceContent: async ({ projects: projectList, ...sectionValues }: Content) => {
      await Promise.all(Object.entries(sectionValues).map(([name, value]) => (
        replaceSection(name as SectionName, value)
      )));
      await projects.deleteMany({});
      await projects.insertMany(projectList.map((project, order) => ({ ...project, order })));
    },
  };
};
