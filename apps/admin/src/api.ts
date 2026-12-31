// Every request goes to /api on the dashboard's own origin, which forwards it
// to the API (the Vite proxy in development, see vite.config.ts). The browser
// sends the session cookie with same-origin requests by default.

export interface Me {
  email: string;
}

export class ApiError extends Error {
  readonly status: number;

  // The parsed JSON error body, e.g. { error: 'invalid_request', issues: [...] }.
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    super(`The API answered ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export const api = async <T = undefined>(
  path: string,
  { method = 'GET', body }: { method?: string; body?: unknown } = {},
): Promise<T> => {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data: unknown = res.status === 204 ? undefined : await res.json().catch(() => undefined);
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
};
