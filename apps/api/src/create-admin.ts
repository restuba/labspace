// Creates the admin account. There is no register endpoint on purpose: the
// only way to get an account is to run this with access to the database.
// Usage: pnpm --filter @labspace/api create-admin you@example.com
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { MongoClient } from 'mongodb';
import { hashPassword } from './auth/password.ts';
import { EmailSchema } from './auth/service.ts';
import { createAuthStore } from './auth/store.ts';
import { loadEnv } from './env.ts';

const env = loadEnv(process.env);
const email = EmailSchema.parse(process.argv[2]);

// Readline echoes what you type to `output`. Muting that stream while the
// password is typed keeps it off the screen. Piped input works too.
let muted = false;
const output = new Writable({
  write(chunk, encoding, callback) {
    if (!muted) process.stdout.write(chunk, encoding);
    callback();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();

const askHidden = async (question: string) => {
  process.stdout.write(question);
  muted = true;
  const { value = '' } = await lines.next();
  muted = false;
  process.stdout.write('\n');
  return String(value);
};

const password = await askHidden('Password (12-256 characters): ');
const repeat = await askHidden('Repeat password: ');
rl.close();
if (password.length < 12 || password.length > 256) throw new Error('The password must be 12-256 characters.');
if (password !== repeat) throw new Error('The passwords do not match.');

const client = new MongoClient(env.MONGODB_URI);
try {
  const store = createAuthStore(client.db());
  await store.ensureIndexes();
  await store.insertAdmin(email, await hashPassword(password));
  // eslint-disable-next-line no-console -- CLI output
  console.log(`admin ${email} created`);
} finally {
  await client.close();
}
