import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// scrypt from Node's standard library, with the parameters OWASP gives for
// when Argon2id is not available (Node 22 has no built-in Argon2).
// N = 2^17, r = 8, p = 1 uses 128 MiB of memory per hash, which is the point:
// it makes guessing passwords on GPUs expensive.
const LOG_N = 17;
const R = 8;
const P = 1;
const KEY_BYTES = 64;
// Node's default limit (32 MiB) is too low for N = 2^17.
const MAX_MEMORY = 256 * 1024 * 1024;

const derive = (password: string, salt: Buffer, keyBytes: number, logN: number, r: number, p: number) => (
  new Promise<Buffer>((resolve, reject) => {
    const options = {
      N: 2 ** logN, r, p, maxmem: MAX_MEMORY,
    };
    scrypt(password.normalize('NFKC'), salt, keyBytes, options, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  })
);

// Stored in PHC string format, `$scrypt$ln=17,r=8,p=1$<salt>$<hash>`. The
// parameters travel with the hash, so they can be raised later without
// breaking passwords that are already stored.
export const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const key = await derive(password, salt, KEY_BYTES, LOG_N, R, P);
  return `$scrypt$ln=${LOG_N},r=${R},p=${P}$${salt.toString('base64url')}$${key.toString('base64url')}`;
};

export const verifyPassword = async (password: string, stored: string) => {
  const [, algorithm, params, salt, hash] = stored.split('$');
  const match = /^ln=(\d+),r=(\d+),p=(\d+)$/.exec(params ?? '');
  if (algorithm !== 'scrypt' || !match || !salt || !hash) return false;

  const expected = Buffer.from(hash, 'base64url');
  if (expected.length === 0) return false;
  const actual = await derive(
    password,
    Buffer.from(salt, 'base64url'),
    expected.length,
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
  );
  // Constant-time comparison: the time taken does not reveal how many bytes matched.
  return timingSafeEqual(actual, expected);
};
