import {
  ContentSchema, type Content, type Project, type Service,
} from '@labspace/content';
import type { Db, FindOptions } from 'mongodb';

// How content is stored is not the API contract (`Content`):
// - `sections`: one document per single section, `_id` is the section name
// - `projects`, `services`: one document per item, `order` keeps display order
// This module is the only place that knows both shapes.

type SectionName = Exclude<keyof Content, 'projects' | 'services'>;

interface SectionDoc {
  _id: SectionName;
  [field: string]: unknown;
}

type ProjectDoc = Project & { order: number };
type ServiceDoc = Service & { order: number };

export const createContentRepository = (db: Db) => {
  const sections = db.collection<SectionDoc>('sections');
  const projects = db.collection<ProjectDoc>('projects');
  const services = db.collection<ServiceDoc>('services');

  return {
    // Idempotent: MongoDB skips an index that already exists.
    ensureIndexes: async () => {
      await projects.createIndex({ slug: 1 }, { unique: true });
    },

    getContent: async (): Promise<Content> => {
      const ordered: FindOptions = { projection: { _id: 0, order: 0 }, sort: { order: 1 } };
      const [sectionDocs, projectList, serviceList] = await Promise.all([
        sections.find().toArray(),
        projects.find({}, ordered).toArray(),
        services.find({}, ordered).toArray(),
      ]);
      const bySection = Object.fromEntries(sectionDocs.map(({ _id, ...fields }) => [_id, fields]));
      // Validate what comes out of the database before it leaves the API. This
      // also drops any stored field the contract does not know about.
      return ContentSchema.parse({ ...bySection, projects: projectList, services: serviceList });
    },

    // ponytail: not atomic (delete, then insert), because transactions need a
    // replica set. Fine for seeding; the write endpoints (4d) will update one
    // document at a time instead.
    replaceContent: async ({ projects: projectList, services: serviceList, ...singles }: Content) => {
      await Promise.all(Object.entries(singles).map(([name, fields]) => (
        sections.replaceOne({ _id: name as SectionName }, fields, { upsert: true })
      )));
      await projects.deleteMany({});
      await projects.insertMany(projectList.map((project, order) => ({ ...project, order })));
      await services.deleteMany({});
      await services.insertMany(serviceList.map((service, order) => ({ ...service, order })));
    },
  };
};
