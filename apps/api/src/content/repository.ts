import { ContentSchema, type Content, type Project } from '@labspace/content';
import { MongoServerError, type Db } from 'mongodb';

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

// Expected failures are results, not exceptions; the routes map them to status codes.
export type WriteResult = { ok: true } | { ok: false; reason: 'not_found' | 'duplicate' | 'order_mismatch' };

const toSectionDoc = (value: Content[SectionName]) => (Array.isArray(value) ? { items: value } : value);

// E11000: the unique index on `slug` refused the write.
const duplicateOr = (error: unknown): WriteResult => {
  if (error instanceof MongoServerError && error.code === 11000) return { ok: false, reason: 'duplicate' };
  throw error;
};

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

    replaceSection,

    // A new project goes to the end of the list.
    insertProject: async (project: Project): Promise<WriteResult> => {
      const last = await projects.findOne({}, { sort: { order: -1 }, projection: { order: 1 } });
      try {
        await projects.insertOne({ ...project, order: (last?.order ?? -1) + 1 });
        return { ok: true };
      } catch (error) {
        return duplicateOr(error);
      }
    },

    // Replaces everything except the position. The slug may change, as long
    // as no other project already uses the new one.
    replaceProject: async (slug: string, project: Project): Promise<WriteResult> => {
      const current = await projects.findOne({ slug }, { projection: { order: 1 } });
      if (!current) return { ok: false, reason: 'not_found' };
      const { _id: id, order } = current;
      try {
        await projects.replaceOne({ _id: id }, { ...project, order });
        return { ok: true };
      } catch (error) {
        return duplicateOr(error);
      }
    },

    deleteProject: async (slug: string): Promise<WriteResult> => {
      const { deletedCount } = await projects.deleteOne({ slug });
      return deletedCount === 1 ? { ok: true } : { ok: false, reason: 'not_found' };
    },

    // ponytail: one update per project, so not atomic. If it fails halfway,
    // the order is partly applied; saving the order again repairs it. A
    // transaction would make it atomic, but needs a replica set.
    reorderProjects: async (slugs: string[]): Promise<WriteResult> => {
      const current = await projects.distinct('slug');
      const wanted = new Set(slugs);
      // The new order must name every existing project exactly once.
      const complete = wanted.size === slugs.length
        && slugs.length === current.length
        && current.every((slug) => wanted.has(slug));
      if (!complete) return { ok: false, reason: 'order_mismatch' };

      await projects.bulkWrite(slugs.map((slug, order) => ({
        updateOne: { filter: { slug }, update: { $set: { order } } },
      })));
      return { ok: true };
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

export type ContentRepository = ReturnType<typeof createContentRepository>;
