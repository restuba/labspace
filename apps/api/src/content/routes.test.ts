import { seed } from '@labspace/content/seed';
import { MongoClient } from 'mongodb';
import {
  afterAll, beforeAll, beforeEach, describe, expect, it,
} from 'vitest';
import { createApp } from '../app.ts';
import { hashPassword } from '../auth/password.ts';
import { createAuthStore } from '../auth/store.ts';
import { createContentRepository } from './repository.ts';

const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27018';
const client = new MongoClient(uri);
// A database of its own, so test files can run in parallel.
const db = client.db('labspace_test_writes');
const content = createContentRepository(db);
const app = createApp({ db });

let cookie = '';

// Same origin as app.request() uses, so csrf() lets bodiless DELETEs through.
const send = (method: string, path: string, body?: unknown, { signedIn = true } = {}) => app.request(path, {
  method,
  headers: {
    Origin: 'http://localhost',
    ...(signedIn && { Cookie: cookie }),
    ...(body !== undefined && { 'Content-Type': 'application/json' }),
  },
  body: body === undefined ? undefined : JSON.stringify(body),
});

const current = async () => (await app.request('/content')).json() as Promise<typeof seed>;
const slugs = async () => (await current()).projects.map((p) => p.slug);

const [tatalaku, cuplikan] = seed.projects;
const newProject = {
  slug: 'labspace',
  title: 'Labspace',
  tags: ['Hono'],
  description: 'This site.',
  mediaBg: '#FFFFFF',
  imageAlt: 'Labspace',
};

beforeAll(async () => {
  await client.connect();
  await db.dropDatabase();
  const auth = createAuthStore(db);
  await Promise.all([content.ensureIndexes(), auth.ensureIndexes()]);
  await auth.insertAdmin('admin@example.com', await hashPassword('correct horse battery staple'));
  const res = await send('POST', '/auth/login', { email: 'admin@example.com', password: 'correct horse battery staple' }, { signedIn: false });
  cookie = (res.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
}, 30_000);

// Every test starts from the seed content.
beforeEach(() => content.replaceContent(seed));

afterAll(async () => {
  await db.dropDatabase();
  await client.close();
});

describe('writes', () => {
  it('require a login', async () => {
    const attempts = await Promise.all([
      send('PUT', '/sections/hero', seed.hero, { signedIn: false }),
      send('POST', '/projects', newProject, { signedIn: false }),
      send('PUT', '/projects/order', { slugs: await slugs() }, { signedIn: false }),
      send('PUT', '/projects/cuplikan', cuplikan, { signedIn: false }),
      send('DELETE', '/projects/cuplikan', undefined, { signedIn: false }),
    ]);

    expect(attempts.map((res) => res.status)).toEqual([401, 401, 401, 401, 401]);
    expect(await current()).toEqual(seed);
  });

  it('reject an oversized body before reading it', async () => {
    const res = await send('POST', '/projects', { ...newProject, description: 'x'.repeat(200 * 1024) });

    expect(res.status).toBe(413);
  });
});

describe('sections', () => {
  it('replaces a section', async () => {
    const res = await send('PUT', '/sections/hero', { ...seed.hero, title: 'new title' });

    expect(res.status).toBe(204);
    expect((await current()).hero.title).toBe('new title');
  });

  it('replaces the services list as a whole', async () => {
    const res = await send('PUT', '/sections/services', [{ title: 'Only', items: ['Hono'] }]);

    expect(res.status).toBe(204);
    expect((await current()).services).toEqual([{ title: 'Only', items: ['Hono'] }]);
  });

  it('lists every invalid field', async () => {
    const res = await send('PUT', '/sections/hero', { ...seed.hero, title: '  ', meta: [{ label: 'Type' }] });

    expect(res.status).toBe(400);
    const { issues } = await res.json() as { issues: { path: string }[] };
    expect(issues.map((issue) => issue.path).sort()).toEqual(['meta.0.value', 'title']);
  });

  it('returns 404 for anything that is not a section', async () => {
    const statuses = await Promise.all(['projects', 'constructor', 'nope'].map(async (name) => (
      (await send('PUT', `/sections/${name}`, {})).status
    )));

    expect(statuses).toEqual([404, 404, 404]);
  });
});

describe('projects', () => {
  it('creates a project at the end of the list', async () => {
    const res = await send('POST', '/projects', newProject);

    expect(res.status).toBe(201);
    expect((await slugs()).at(-1)).toBe('labspace');
  });

  it('refuses a slug that is already taken', async () => {
    expect((await send('POST', '/projects', { ...newProject, slug: 'tatalaku' })).status).toBe(409);
  });

  it('replaces a project in place, including a new slug', async () => {
    const res = await send('PUT', '/projects/cuplikan', { ...cuplikan, slug: 'cuplikan-v2', title: 'Cuplikan 2' });

    expect(res.status).toBe(204);
    const { projects } = await current();
    expect(projects[1]).toMatchObject({ slug: 'cuplikan-v2', title: 'Cuplikan 2' });
  });

  it('returns 404 for an unknown project and 409 for a taken slug', async () => {
    expect((await send('PUT', '/projects/missing', cuplikan)).status).toBe(404);
    expect((await send('PUT', '/projects/cuplikan', { ...cuplikan, slug: 'tatalaku' })).status).toBe(409);
  });

  it('deletes a project once', async () => {
    expect((await send('DELETE', '/projects/wadhbank')).status).toBe(204);
    expect(await slugs()).not.toContain('wadhbank');
    expect((await send('DELETE', '/projects/wadhbank')).status).toBe(404);
  });

  it('reorders projects', async () => {
    const reversed = (await slugs()).reverse();

    expect((await send('PUT', '/projects/order', { slugs: reversed })).status).toBe(204);
    expect(await slugs()).toEqual(reversed);
  });

  it('refuses an order that does not list every project exactly once', async () => {
    const order = await slugs();

    expect((await send('PUT', '/projects/order', { slugs: order.slice(1) })).status).toBe(409);
    expect((await send('PUT', '/projects/order', { slugs: [...order.slice(1), order[1]] })).status).toBe(409);
    expect(await slugs()).toEqual(order);
  });

  it('rejects unsafe or malformed values', async () => {
    const cases = [
      // eslint-disable-next-line no-script-url -- the point is that it gets rejected
      { href: 'javascript:alert(1)' },
      { image: '//evil.example/x.png' },
      { mediaBg: 'red' },
      { slug: 'Not A Slug' },
      { slug: 'order' },
      { caseStudy: { ...tatalaku.caseStudy, liveHref: 'ftp://x' } },
    ];
    const statuses = await Promise.all(cases.map(async (change) => (
      (await send('POST', '/projects', { ...newProject, ...change })).status
    )));

    expect(statuses).toEqual(cases.map(() => 400));
  });
});
