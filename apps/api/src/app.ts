import { Hono } from 'hono';
import { csrf } from 'hono/csrf';
import type { Db } from 'mongodb';
import { createAuthRoutes, socketIp, type ClientIp } from './auth/routes.ts';
import { createAuthService } from './auth/service.ts';
import { createAuthStore } from './auth/store.ts';
import { createContentRepository } from './content/repository.ts';

interface Deps {
  db: Db;
  // How to tell clients apart for the login rate limit.
  clientIp?: ClientIp;
}

// The app receives its dependencies instead of creating them, so tests can
// pass a test database and production passes the real one.
export const createApp = ({ db, clientIp = socketIp }: Deps) => {
  const app = new Hono();
  const content = createContentRepository(db);
  const auth = createAuthService(createAuthStore(db));

  // Rejects state-changing requests that a page on another site could send
  // without a CORS preflight (forms, bodiless POSTs). JSON requests from other
  // origins need a preflight, which this API never grants.
  app.use(csrf());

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

  app.route('/auth', createAuthRoutes(auth, clientIp));

  return app;
};
