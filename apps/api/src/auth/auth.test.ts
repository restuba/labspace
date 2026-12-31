import { createHash } from 'node:crypto';
import { MongoClient } from 'mongodb';
import {
  afterAll, beforeAll, describe, expect, it,
} from 'vitest';
import { createApp } from '../app.ts';
import { hashPassword } from './password.ts';
import { createAuthService } from './service.ts';
import { createAuthStore } from './store.ts';

const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27018';
const client = new MongoClient(uri);
// A database of its own, so test files can run in parallel.
const db = client.db('labspace_test_auth');
const store = createAuthStore(db);

const email = 'admin@example.com';
const password = 'correct horse battery staple';

// Every test logs in from its own IP, so one test's failed attempts cannot
// trip the rate limit in another.
let lastIp = 0;
const freshIp = () => {
  lastIp += 1;
  return `203.0.113.${lastIp}`;
};

const appFrom = (ip: string) => createApp({ db, clientIp: () => ip });

const login = (ip: string, body: unknown) => appFrom(ip).request('/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

// `__Host-session=<token>` from the Set-Cookie header.
const cookieOf = (res: Response) => (res.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
const tokenOf = (res: Response) => cookieOf(res).split('=')[1] ?? '';

beforeAll(async () => {
  await client.connect();
  await db.dropDatabase();
  await store.ensureIndexes();
  await store.insertAdmin(email, await hashPassword(password));
});

afterAll(async () => {
  await db.dropDatabase();
  await client.close();
});

// Every login runs scrypt, which is slow on purpose.
describe('auth', { timeout: 30_000 }, () => {
  it('logs in and sets a hardened session cookie', async () => {
    const res = await login(freshIp(), { email, password });

    expect(res.status).toBe(204);
    const cookie = res.headers.get('set-cookie') ?? '';
    expect(cookie).toMatch(/^__Host-session=[\w-]{43};/);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Lax');
    expect(cookie).toContain('Max-Age=604800');
  });

  it('returns the admin for a valid session and 401 without one', async () => {
    const cookie = cookieOf(await login(freshIp(), { email, password }));
    const app = appFrom(freshIp());

    const me = await app.request('/auth/me', { headers: { Cookie: cookie } });
    expect(me.status).toBe(200);
    expect(await me.json()).toEqual({ email });

    expect((await app.request('/auth/me')).status).toBe(401);
  });

  it('answers a wrong password and an unknown email the same way', async () => {
    const wrong = await login(freshIp(), { email, password: 'wrong password' });
    const unknown = await login(freshIp(), { email: 'nobody@example.com', password });

    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(await wrong.json()).toEqual(await unknown.json());
    expect(wrong.headers.get('set-cookie')).toBeNull();
  });

  it('stores only a hash of the session token', async () => {
    const token = tokenOf(await login(freshIp(), { email, password }));
    const hash = createHash('sha256').update(token).digest('hex');
    const sessions = db.collection<{ _id: string }>('sessions');

    expect(await sessions.countDocuments({ _id: token })).toBe(0);
    expect(await sessions.countDocuments({ _id: hash })).toBe(1);
  });

  it('logs out: the old cookie stops working', async () => {
    const cookie = cookieOf(await login(freshIp(), { email, password }));
    const app = appFrom(freshIp());

    const res = await app.request('/auth/logout', {
      method: 'POST',
      headers: { Cookie: cookie, Origin: 'http://localhost' },
    });
    expect(res.status).toBe(204);
    expect(res.headers.get('set-cookie')).toMatch(/^__Host-session=;/);
    expect((await app.request('/auth/me', { headers: { Cookie: cookie } })).status).toBe(401);
  });

  it('refuses a logout posted from another site (CSRF)', async () => {
    const res = await appFrom(freshIp()).request('/auth/logout', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    });

    expect(res.status).toBe(403);
  });

  it('treats an expired session as logged out', async () => {
    const token = tokenOf(await login(freshIp(), { email, password }));
    const eightDaysLater = () => new Date(Date.now() + 8 * 24 * 60 * 60 * 1000);

    expect(await createAuthService(store).authenticate(token)).not.toBeNull();
    expect(await createAuthService(store, eightDaysLater).authenticate(token)).toBeNull();
  });

  it('blocks an IP after 5 failed logins, even with the right password', async () => {
    const ip = freshIp();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      // eslint-disable-next-line no-await-in-loop -- the attempts must be sequential
      expect((await login(ip, { email, password: 'wrong password' })).status).toBe(401);
    }

    expect((await login(ip, { email, password })).status).toBe(429);
    expect((await login(freshIp(), { email, password })).status).toBe(204);
  });

  it('rejects a malformed body', async () => {
    expect((await login(freshIp(), { email: 'not-an-email', password })).status).toBe(400);
  });
});
