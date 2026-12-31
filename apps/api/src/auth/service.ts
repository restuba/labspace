import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { hashPassword, verifyPassword } from './password.ts';
import type { AuthStore } from './store.ts';

// Login rules, independent of HTTP. The routes translate them to status codes.

// Emails are trimmed and lowercased both when the account is created and at
// login, so `Admin@Example.com ` and `admin@example.com` are the same account.
export const EmailSchema = z.string().trim().toLowerCase().pipe(z.email());

// 7 days from login, not extended on use.
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_FAILURES = 5;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;

export interface Admin {
  id: string;
  email: string;
}

type LoginResult = { ok: true; token: string } | { ok: false; reason: 'invalid' | 'rate_limited' };

// The database keeps only a hash of the token, so a leaked database cannot be
// used to log in. A fast hash is enough here: the token is 32 random bytes,
// not a password someone could guess.
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

// Checked against when the email is unknown, so the response takes as long as
// a wrong password and does not reveal which emails exist.
let dummyHash: Promise<string> | undefined;

export const createAuthService = (store: AuthStore, now = () => new Date()) => ({
  login: async ({ email, password, ip }: { email: string; password: string; ip: string }): Promise<LoginResult> => {
    // Checked before hashing, so blocked attempts cost no CPU.
    const since = new Date(now().getTime() - FAILURE_WINDOW_MS);
    if (await store.countFailuresSince(ip, since) >= MAX_FAILURES) {
      return { ok: false, reason: 'rate_limited' };
    }

    const admin = await store.findAdminByEmail(email);
    dummyHash ??= hashPassword(randomBytes(32).toString('hex'));
    const valid = await verifyPassword(password, admin?.passwordHash ?? await dummyHash);
    if (!admin || !valid) {
      await store.recordFailure(ip, now());
      return { ok: false, reason: 'invalid' };
    }

    const token = randomBytes(32).toString('base64url');
    const { _id: adminId } = admin;
    await store.insertSession({
      _id: hashToken(token),
      adminId,
      expiresAt: new Date(now().getTime() + SESSION_TTL_MS),
    });
    return { ok: true, token };
  },

  logout: async (token: string) => {
    await store.deleteSession(hashToken(token));
  },

  authenticate: async (token: string): Promise<Admin | null> => {
    const session = await store.findSession(hashToken(token));
    // Not left to the TTL index alone: it deletes expired sessions up to a
    // minute late.
    if (!session || session.expiresAt <= now()) return null;

    const admin = await store.findAdminById(session.adminId);
    if (!admin) return null;
    const { _id: id, email } = admin;
    return { id: id.toHexString(), email };
  },
});

export type AuthService = ReturnType<typeof createAuthService>;
