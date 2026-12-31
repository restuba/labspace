// Fills the database with the initial content from @labspace/content/seed.
// Safe to run again: it replaces the content instead of adding to it.
import { seed } from '@labspace/content/seed';
import { MongoClient } from 'mongodb';
import { createContentRepository } from './content/repository.ts';
import { loadEnv } from './env.ts';

const env = loadEnv(process.env);
const client = new MongoClient(env.MONGODB_URI);

try {
  const content = createContentRepository(client.db());
  await content.ensureIndexes();
  await content.replaceContent(seed);
  // eslint-disable-next-line no-console -- CLI output
  console.log(`seeded ${seed.projects.length} projects and ${seed.services.length} services`);
} finally {
  await client.close();
}
