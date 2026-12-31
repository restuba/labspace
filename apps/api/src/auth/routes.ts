import { getConnInfo } from '@hono/node-server/conninfo';
import { Hono, type Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';
import { z } from 'zod';
import {
  EmailSchema, SESSION_TTL_MS, type Admin, type AuthService,
} from './service.ts';

// Sent as `__Host-session`. With the __Host- prefix the browser only accepts
// the cookie over HTTPS, for this exact host, on path /. A child app on
// another subdomain cannot set or overwrite it.
const COOKIE = 'session';

const LoginBody = z.object({
  email: EmailSchema,
  // An upper bound, so nobody can make the server hash a megabyte of input.
  password: z.string().min(1).max(256),
});

export type ClientIp = (c: Context) => string;

// The address of the TCP peer.
// ponytail: behind a reverse proxy this is the proxy's address, so every
// client would share one rate limit. When deploying, read X-Forwarded-For as
// set by the trusted proxy instead.
export const socketIp: ClientIp = (c) => {
  try {
    return getConnInfo(c).remote.address ?? 'unknown';
  } catch {
    // No Node socket, e.g. app.request() in tests.
    return 'unknown';
  }
};

export const requireAdmin = (auth: AuthService) => createMiddleware<{ Variables: { admin: Admin } }>(
  async (c, next) => {
    const token = getCookie(c, COOKIE, 'host');
    const admin = token ? await auth.authenticate(token) : null;
    if (!admin) return c.json({ error: 'unauthorized' }, 401);
    c.set('admin', admin);
    return next();
  },
);

export const createAuthRoutes = (auth: AuthService, clientIp: ClientIp) => {
  const routes = new Hono();

  routes.post('/login', async (c) => {
    const body = LoginBody.safeParse(await c.req.json().catch(() => null));
    if (!body.success) return c.json({ error: 'invalid_request' }, 400);

    const result = await auth.login({ ...body.data, ip: clientIp(c) });
    if (!result.ok) {
      return result.reason === 'rate_limited'
        ? c.json({ error: 'too_many_attempts' }, 429)
        // The same answer for a wrong password and an unknown email.
        : c.json({ error: 'invalid_credentials' }, 401);
    }

    setCookie(c, COOKIE, result.token, {
      prefix: 'host',
      secure: true,
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
      maxAge: SESSION_TTL_MS / 1000,
    });
    return c.body(null, 204);
  });

  routes.post('/logout', async (c) => {
    const token = getCookie(c, COOKIE, 'host');
    if (token) await auth.logout(token);
    deleteCookie(c, COOKIE, { prefix: 'host', secure: true, path: '/' });
    return c.body(null, 204);
  });

  routes.get('/me', requireAdmin(auth), (c) => c.json({ email: c.get('admin').email }));

  return routes;
};
