import type { Db, ObjectId } from 'mongodb';

interface AdminDoc {
  email: string;
  passwordHash: string;
  createdAt: Date;
}

interface SessionDoc {
  // SHA-256 of the session token. The token itself is never stored.
  _id: string;
  adminId: ObjectId;
  expiresAt: Date;
}

interface LoginFailureDoc {
  ip: string;
  at: Date;
}

const DAY_SECONDS = 24 * 60 * 60;

export const createAuthStore = (db: Db) => {
  const admins = db.collection<AdminDoc>('admins');
  const sessions = db.collection<SessionDoc>('sessions');
  const failures = db.collection<LoginFailureDoc>('login_failures');

  return {
    ensureIndexes: async () => {
      await Promise.all([
        admins.createIndex({ email: 1 }, { unique: true }),
        // TTL indexes: MongoDB deletes these documents by itself once they
        // expire. Its cleanup runs about once a minute, so the service still
        // checks the time on every read; TTL only keeps the collections small.
        sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
        failures.createIndex({ at: 1 }, { expireAfterSeconds: DAY_SECONDS }),
        failures.createIndex({ ip: 1, at: 1 }),
      ]);
    },

    insertAdmin: (email: string, passwordHash: string) => (
      admins.insertOne({ email, passwordHash, createdAt: new Date() })
    ),
    findAdminByEmail: (email: string) => admins.findOne({ email }),
    findAdminById: (id: ObjectId) => admins.findOne({ _id: id }),

    insertSession: (session: SessionDoc) => sessions.insertOne(session),
    findSession: (id: string) => sessions.findOne({ _id: id }),
    deleteSession: (id: string) => sessions.deleteOne({ _id: id }),

    recordFailure: (ip: string, at: Date) => failures.insertOne({ ip, at }),
    countFailuresSince: (ip: string, since: Date) => failures.countDocuments({ ip, at: { $gt: since } }),
  };
};

export type AuthStore = ReturnType<typeof createAuthStore>;
