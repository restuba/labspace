import { Hono } from 'hono';
import type { Db } from 'mongodb';

interface Deps {
  db: Db;
}

// The app receives its dependencies instead of creating them, so tests can
// pass a test database and production passes the real one.
export const createApp = ({ db }: Deps) => {
  const app = new Hono();

  app.get('/health', async (c) => {
    try {
      await db.command({ ping: 1 });
      return c.json({ status: 'ok', db: 'up' });
    } catch {
      return c.json({ status: 'error', db: 'down' }, 503);
    }
  });

  return app;
};
