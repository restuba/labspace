import { MongoClient } from 'mongodb';
import {
  afterAll, beforeAll, describe, expect, it,
} from 'vitest';
import { createApp } from './app.ts';

// Integration test against a real MongoDB: the compose `mongo` service locally,
// a service container in CI (which sets MONGODB_URI).
const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27018';
const client = new MongoClient(uri);

beforeAll(() => client.connect());
afterAll(() => client.close());

describe('GET /health', () => {
  it('reports the database as up', async () => {
    const app = createApp({ db: client.db('labspace_test') });

    const res = await app.request('/health');

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok', db: 'up' });
  });

  it('returns 503 when the database is unreachable', async () => {
    const unreachable = new MongoClient('mongodb://127.0.0.1:1', { serverSelectionTimeoutMS: 100 });
    const app = createApp({ db: unreachable.db('labspace_test') });

    const res = await app.request('/health');

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ status: 'error', db: 'down' });
    await unreachable.close();
  });
});
