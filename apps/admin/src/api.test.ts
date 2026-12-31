import {
  afterEach, describe, expect, it, vi,
} from 'vitest';
import { api, ApiError } from './api';

const respondWith = (status: number, body?: unknown, contentType = 'application/json') => vi.fn(async () => (
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': contentType } })
));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api', () => {
  it('sends JSON to /api and returns the parsed response', async () => {
    const fetchMock = respondWith(201, { slug: 'x' });
    vi.stubGlobal('fetch', fetchMock);

    expect(await api('/projects', { method: 'POST', body: { slug: 'x' } })).toEqual({ slug: 'x' });
    expect(fetchMock).toHaveBeenCalledWith('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"slug":"x"}',
    });
  });

  it('returns nothing for 204 No Content', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 204 })));

    expect(await api('/auth/logout', { method: 'POST' })).toBeUndefined();
  });

  it('throws an ApiError carrying the status and the error body', async () => {
    vi.stubGlobal('fetch', respondWith(400, { error: 'invalid_request' }));

    const error = await api('/sections/hero', { method: 'PUT', body: {} }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, body: { error: 'invalid_request' } });
  });

  it('fails loudly when a success is not JSON (the request never reached the API)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<!doctype html>', { status: 200, headers: { 'Content-Type': 'text/html' } })));

    await expect(api('/auth/me')).rejects.toThrow(/Expected JSON from \/api\/auth\/me but got text\/html/);
  });
});
