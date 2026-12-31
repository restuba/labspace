import { z } from 'zod';

const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  // A regex, not z.url(): multi-host replica-set URIs are valid MongoDB
  // connection strings but not valid WHATWG URLs.
  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://'),
});

export type Env = z.infer<typeof EnvSchema>;

// Fail at startup with a readable message, not later on first use.
export const loadEnv = (source: Record<string, string | undefined>): Env => {
  const result = EnvSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid environment:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
};
