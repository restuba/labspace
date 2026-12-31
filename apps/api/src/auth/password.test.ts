import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password.ts';

// scrypt is slow on purpose (a few hundred milliseconds per hash).
describe('password hashing', { timeout: 30_000 }, () => {
  it('verifies the right password and rejects any other', async () => {
    const stored = await hashPassword('correct horse battery staple');

    expect(stored).toMatch(/^\$scrypt\$ln=17,r=8,p=1\$[\w-]{22}\$[\w-]{86}$/);
    expect(await verifyPassword('correct horse battery staple', stored)).toBe(true);
    expect(await verifyPassword('correct horse battery stapl', stored)).toBe(false);
  });

  it('salts every hash', async () => {
    expect(await hashPassword('same password')).not.toBe(await hashPassword('same password'));
  });

  it('returns false for a malformed stored hash instead of throwing', async () => {
    expect(await verifyPassword('anything', 'not-a-hash')).toBe(false);
  });
});
