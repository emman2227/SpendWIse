import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearStoredTokens, getStoredTokens, saveTokens } from '../../auth/secure-storage';
import { api, ApiClientError } from '../client';

describe('Mobile API Client Smoke & Interceptor Test', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(async () => {
    await clearStoredTokens();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('authenticates, attaches Bearer headers, and silently refreshes on 401', async () => {
    globalThis.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      const urlStr = String(url);

      // 1. Login endpoint
      if (urlStr.includes('/auth/login')) {
        return new Response(
          JSON.stringify({
            data: {
              user: { id: 'u1', email: 'demo@spendwise.com', name: 'Demo' },
              tokens: {
                accessToken: 'initial_access_token',
                refreshToken: 'initial_refresh_token',
                expiresIn: 900,
              },
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        );
      }

      // 2. Refresh endpoint
      if (urlStr.includes('/auth/refresh')) {
        return new Response(
          JSON.stringify({
            data: {
              user: { id: 'u1', email: 'demo@spendwise.com' },
              tokens: {
                accessToken: 'rotated_access_token',
                refreshToken: 'rotated_refresh_token',
                expiresIn: 900,
              },
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        );
      }

      // 3. Protected endpoint (/users/me)
      if (urlStr.includes('/users/me')) {
        const authHeader =
          (init?.headers as Headers)?.get?.('Authorization') ??
          (init?.headers as Record<string, string>)?.[`Authorization`];

        // First attempt with expired token fails with 401
        if (authHeader?.includes('expired_token')) {
          return new Response(JSON.stringify({ message: 'Unauthorized' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        // Retry with rotated token succeeds
        if (
          authHeader?.includes('rotated_access_token') ||
          authHeader?.includes('initial_access_token')
        ) {
          return new Response(
            JSON.stringify({
              data: { id: 'u1', email: 'demo@spendwise.com', name: 'Demo' },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }

        return new Response(JSON.stringify({ message: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ data: null }), { status: 200 });
    });

    // Step A: Login
    const loginResult = await api.post<{
      user: { id: string; email: string };
      tokens: { accessToken: string; refreshToken: string };
    }>('/auth/login', { email: 'demo@spendwise.com', password: 'password123' });

    expect(loginResult.user.email).toBe('demo@spendwise.com');
    await saveTokens(loginResult.tokens);

    // Step B: Call protected route
    const userProfile = await api.get<{ id: string; email: string }>('/users/me');
    expect(userProfile.email).toBe('demo@spendwise.com');

    // Step C: Simulate expired token and test silent refresh interceptor
    await saveTokens({
      accessToken: 'expired_token',
      refreshToken: 'initial_refresh_token',
    });

    const refreshedProfile = await api.get<{ id: string; email: string }>('/users/me');
    expect(refreshedProfile.email).toBe('demo@spendwise.com');

    const updatedTokens = await getStoredTokens();
    expect(updatedTokens.accessToken).toBe('rotated_access_token');
    expect(updatedTokens.refreshToken).toBe('rotated_refresh_token');
  });

  it('rejects with ApiClientError when unauthenticated on protected routes without tokens', async () => {
    globalThis.fetch = vi.fn().mockImplementation(async () => {
      return new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    await clearStoredTokens();
    await expect(api.get('/users/me')).rejects.toThrow(ApiClientError);
  });
});
