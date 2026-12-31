import { seed } from '@labspace/content/seed';
import { MongoClient } from 'mongodb';
import {
  afterAll, beforeAll, describe, expect, it,
} from 'vitest';
import { createApp } from '../app.ts';
import { createContentRepository } from './repository.ts';

const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27018';
const client = new MongoClient(uri);
// A database of its own, so test files can run in parallel.
const db = client.db('labspace_test_content');
const content = createContentRepository(db);

beforeAll(async () => {
  await client.connect();
  await db.dropDatabase();
  await content.ensureIndexes();
  await content.replaceContent(seed);
});

afterAll(async () => {
  await db.dropDatabase();
  await client.close();
});

describe('GET /content', () => {
  it('returns exactly the seeded content, in the original order', async () => {
    const res = await createApp({ db }).request('/content');

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(seed);
  });
});

describe('projects collection', () => {
  it('rejects a second project with the same slug', async () => {
    const [first] = seed.projects;

    await expect(db.collection('projects').insertOne({ ...first, order: 99 }))
      .rejects.toThrow(/duplicate key/);
  });
});
