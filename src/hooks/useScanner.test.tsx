import { describe, expect, it, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import type { PropsWithChildren } from 'react';

import { useScanner } from './useScanner';
import { initAuthBridge } from '@/shared/api';
import { useAuthStore } from '@/features/auth/stores/auth';
import { mapUserProfileToUser } from '@/features/auth/mappers/userMapper';
import { server } from '@/test/mocks/server';
import { API_BASE_URL } from '@/shared/api';
import { db } from '@/shared/db/db';
import { fakeProfile } from '@/test/mocks/handlers';

initAuthBridge();

function wrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

function makeFile(bytes: number, type: string): File {
  return new File([new Uint8Array(bytes)], 'x', { type });
}

describe('useScanner', () => {
  beforeEach(async () => {
    localStorage.clear();
    useAuthStore.getState().clearAuth();
    useAuthStore.getState().setSession({
      access: 'access.tok',
      refresh: 'refresh.tok',
      user: mapUserProfileToUser(fakeProfile),
    });
    try {
      await db.scans.clear();
    } catch {
      /* ignore — happy-dom may lack indexedDB */
    }
  });

  it('analyze success unwraps ScanEntry + decrements quota', async () => {
    const { result } = renderHook(() => useScanner(), { wrapper: wrapper() });

    expect(result.current.scansRemaining).toBe(10);

    await act(async () => {
      await result.current.analyze(makeFile(1024, 'image/jpeg'));
    });

    await waitFor(() => {
      expect(result.current.result?.verdict).toBe('no');
    });
    expect(result.current.result?.triggered_conditions).toEqual(['celiac']);
    expect(result.current.scansRemaining).toBe(9);
  });

  it('rejects invalid file before hitting network', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const { result } = renderHook(() => useScanner(), { wrapper: wrapper() });

    await act(async () => {
      await expect(
        result.current.analyze(makeFile(1024, 'application/pdf')),
      ).rejects.toMatchObject({ code: 'validation_error', validation: true });
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('rejects file > 5MB before hitting network', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const { result } = renderHook(() => useScanner(), { wrapper: wrapper() });

    await act(async () => {
      await expect(
        result.current.analyze(makeFile(6 * 1024 * 1024, 'image/jpeg')),
      ).rejects.toMatchObject({ code: 'validation_error' });
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('429 sets scansRemaining to 0 + surfaces error', async () => {
    server.use(
      http.post(`${API_BASE_URL}/scanner/analyze/`, () =>
        HttpResponse.json({ detail: 'Daily limit exceeded' }, { status: 429 }),
      ),
    );

    const { result } = renderHook(() => useScanner(), { wrapper: wrapper() });

    await act(async () => {
      await expect(
        result.current.analyze(makeFile(1024, 'image/jpeg')),
      ).rejects.toMatchObject({ status: 429 });
    });

    expect(result.current.scansRemaining).toBe(0);
    expect(result.current.error?.status).toBe(429);
  });

  it('400 surfaces ApiError without changing quota', async () => {
    server.use(
      http.post(`${API_BASE_URL}/scanner/analyze/`, () =>
        HttpResponse.json(
          { error: 'Invalid image', detail: { image_base64: ['bad'] } },
          { status: 400 },
        ),
      ),
    );

    const { result } = renderHook(() => useScanner(), { wrapper: wrapper() });

    await act(async () => {
      await expect(
        result.current.analyze(makeFile(1024, 'image/jpeg')),
      ).rejects.toMatchObject({ status: 400, message: 'Invalid image' });
    });
    expect(result.current.scansRemaining).toBe(10);
  });
});
