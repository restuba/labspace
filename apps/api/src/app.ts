import { Hono } from 'hono';
import type { Db } from 'mongodb';
import { createContentRepository } from './content/repository.ts';

interface Deps {
  db: Db;
}

// The app receives its dependencies instead of creating them, so tests can
// pass a test database and production passes the real one.
export const createApp = ({ db }: Deps) => {
  const app = new Hono();
  const content = createContentRepository(db);

  app.get('/health', async (c) => {
    try {
      await db.command({ ping: 1 });
      return c.json({ status: 'ok', db: 'up' });
    } catch {
      return c.json({ status: 'error', db: 'down' }, 503);
    }
  });

  // Everything the site renders, in one response. The site build fetches this.
  app.get('/content', async (c) => c.json(await content.getContent()));

  return app;
};
