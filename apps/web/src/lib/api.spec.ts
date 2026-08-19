import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { apiFetch, apiJson, getApiErrorMessage } from './api';

describe('getApiErrorMessage', () => {
  it('reads a string message', () => {
    expect(getApiErrorMessage({ message: 'Nope' }, 'fallback')).toBe('Nope');
  });

  it('reads the first array message', () => {
    expect(getApiErrorMessage({ message: ['First', 'Second'] }, 'fallback')).toBe('First');
  });

  it('uses the fallback when message is missing', () => {
    expect(getApiErrorMessage(null, 'fallback')).toBe('fallback');
  });
});

describe('apiFetch', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = 'http://localhost:4000/';
    globalThis.fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('sends credentials and strips a trailing slash from the base url', async () => {
    await apiFetch('/auth/me');

    expect(globalThis.fetch).toHaveBeenCalledWith('http://localhost:4000/auth/me', {
      credentials: 'include',
    });
  });
});

describe('apiJson', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = 'http://localhost:4000';
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('posts json with credentials and returns the body', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 1, email: 'user@example.com', role: 'user' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(
      apiJson('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'a', password: 'b' }),
      }),
    ).resolves.toEqual({ id: 1, email: 'user@example.com', role: 'user' });

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:4000/auth/login',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      }),
    );
  });

  it('throws the api error message', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Invalid email or password' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(apiJson('/auth/login', { method: 'POST', body: '{}' })).rejects.toThrow(
      'Invalid email or password',
    );
  });
});
