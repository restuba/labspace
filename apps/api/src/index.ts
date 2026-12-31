import { serve } from '@hono/node-server';
import { MongoClient } from 'mongodb';
import { createApp } from './app.ts';
import { createAuthStore } from './auth/store.ts';
import { createContentRepository } from './content/repository.ts';
import { loadEnv } from './env.ts';

const env = loadEnv(process.env);

const client = new MongoClient(env.MONGODB_URI);
await client.connect();

// The database name comes from the path of MONGODB_URI.
const db = client.db();
await Promise.all([
  createContentRepository(db).ensureIndexes(),
  createAuthStore(db).ensureIndexes(),
]);
const app = createApp({ db });

const server = serve({ fetch: app.fetch, port: env.PORT }, (info) => {
  // ponytail: plain console until the API gets a structured logger.
  // eslint-disable-next-line no-console
  console.log(`api listening on http://localhost:${info.port}`);
});

// Stop taking new requests, let in-flight ones finish, then close the pool.
const shutdown = () => {
  server.close(async () => {
    await client.close();
    process.exit(0);
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
