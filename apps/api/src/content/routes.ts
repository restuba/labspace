import { ContentSchema, ProjectSchema } from '@labspace/content';
import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { requireAdmin } from '../auth/routes.ts';
import type { AuthService } from '../auth/service.ts';
import type { ContentRepository, SectionName, WriteResult } from './repository.ts';

// The HTTP layer: validate input at the boundary, call the repository, map the
// result to a status code. There is no service layer for content: the only
// rule beyond validation (a new order must list every project once) is a data
// integrity check, and it lives in the repository.

// Every section except projects, which have their own endpoints below.
const sectionSchemas = ContentSchema.omit({ projects: true }).shape;
// Own keys only, so 'constructor' or '__proto__' never count as a section.
const isSection = (name: string): name is SectionName => Object.hasOwn(sectionSchemas, name);

// 'order' would be unreachable: PUT /projects/order is the reorder endpoint.
const WritableProject = ProjectSchema.refine((project) => project.slug !== 'order', {
  path: ['slug'],
  message: "'order' is reserved",
});

const OrderBody = z.object({ slugs: z.array(z.string()).max(50) });

// Invalid JSON becomes undefined, which the schema then rejects with a 400 like
// any other bad input.
const readJson = (c: Context) => c.req.json().catch(() => undefined);

// One entry per failing field, so the dashboard can show each next to its input.
const invalid = (c: Context, error: z.ZodError) => c.json({
  error: 'invalid_request',
  issues: error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
}, 400);

const STATUS = { not_found: 404, duplicate: 409, order_mismatch: 409 } as const;

const respond = (c: Context, result: WriteResult) => (
  result.ok ? c.body(null, 204) : c.json({ error: result.reason }, STATUS[result.reason])
);

export const createContentRoutes = (content: ContentRepository, auth: AuthService) => {
  const routes = new Hono();
  const admin = requireAdmin(auth);

  // Everything the site renders, in one response. The site build fetches this.
  routes.get('/content', async (c) => c.json(await content.getContent()));

  routes.put('/sections/:name', admin, async (c) => {
    const name = c.req.param('name');
    if (!isSection(name)) return c.json({ error: 'not_found' }, 404);
    const body = sectionSchemas[name].safeParse(await readJson(c));
    if (!body.success) return invalid(c, body.error);
    await content.replaceSection(name, body.data);
    return c.body(null, 204);
  });

  routes.post('/projects', admin, async (c) => {
    const body = WritableProject.safeParse(await readJson(c));
    if (!body.success) return invalid(c, body.error);
    const result = await content.insertProject(body.data);
    return result.ok ? c.json(body.data, 201) : respond(c, result);
  });

  // Registered before /projects/:slug, so 'order' is never read as a slug.
  routes.put('/projects/order', admin, async (c) => {
    const body = OrderBody.safeParse(await readJson(c));
    if (!body.success) return invalid(c, body.error);
    return respond(c, await content.reorderProjects(body.data.slugs));
  });

  routes.put('/projects/:slug', admin, async (c) => {
    const body = WritableProject.safeParse(await readJson(c));
    if (!body.success) return invalid(c, body.error);
    return respond(c, await content.replaceProject(c.req.param('slug'), body.data));
  });

  routes.delete('/projects/:slug', admin, async (c) => (
    respond(c, await content.deleteProject(c.req.param('slug')))
  ));

  return routes;
};
