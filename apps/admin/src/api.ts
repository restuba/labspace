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
  const json = res.headers.get('content-type')?.includes('application/json') ?? false;
  const data: unknown = json ? await res.json() : undefined;
  if (!res.ok) throw new ApiError(res.status, data);
  // A success that is not JSON means the request never reached the API, e.g.
  // the proxy is not running and the dev server answered with index.html.
  // Fail here, loudly, instead of handing `undefined` to a page.
  if (!json && res.status !== 204) {
    throw new Error(`Expected JSON from /api${path} but got ${res.headers.get('content-type') ?? 'no content type'}. Is the API proxy running?`);
  }
  return data as T;
};
