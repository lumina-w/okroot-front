import { describe, expect, it, beforeEach } from 'vitest';

import { useAuthStore } from './auth';
import { mapUserProfileToUser } from '@/lib/userMapper';
import { fakeProfile } from '@/test/mocks/handlers';
import type { AuthResponse } from '@/types/auth';

const STORAGE_KEY = 'root.auth';

const session: AuthResponse = {
  access: 'access.jwt.token',
  refresh: 'refresh.jwt.token',
  user: mapUserProfileToUser(fakeProfile),
};

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.getState().clearAuth();
  });

  it('setSession persists to localStorage', () => {
    useAuthStore.getState().setSession(session);

    const state = useAuthStore.getState();
    expect(state.access).toBe(session.access);
    expect(state.refresh).toBe(session.refresh);
    expect(state.user?.email).toBe(session.user.email);
    expect(state.status).toBe('authenticated');

    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
  });

  it('clearAuth wipes state and storage', () => {
    useAuthStore.getState().setSession(session);
    useAuthStore.getState().clearAuth();

    const state = useAuthStore.getState();
    expect(state.access).toBeNull();
    expect(state.refresh).toBeNull();
    expect(state.user).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('setTokens updates both access + refresh', () => {
    useAuthStore.getState().setSession(session);
    useAuthStore.getState().setTokens('new.access', 'new.refresh');

    const state = useAuthStore.getState();
    expect(state.access).toBe('new.access');
    expect(state.refresh).toBe('new.refresh');

    const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY) as string);
    expect(persisted.access).toBe('new.access');
    expect(persisted.refresh).toBe('new.refresh');
  });

  it('setAccessToken updates only access', () => {
    useAuthStore.getState().setSession(session);
    useAuthStore.getState().setAccessToken('new.access');

    const state = useAuthStore.getState();
    expect(state.access).toBe('new.access');
    expect(state.refresh).toBe(session.refresh);
  });

  it('hydrate restores from localStorage and revives Date', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ access: session.access, refresh: session.refresh, user: session.user }),
    );

    useAuthStore.getState().hydrate();

    const state = useAuthStore.getState();
    expect(state.access).toBe(session.access);
    expect(state.user?.email).toBe(session.user.email);
    expect(state.user?.dateJoined).toBeInstanceOf(Date);
    expect(state.status).toBe('authenticated');
  });

  it('hydrate ignores malformed payloads', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    useAuthStore.getState().hydrate();
    expect(useAuthStore.getState().access).toBeNull();
  });

  it('updateUser patches without touching tokens', () => {
    useAuthStore.getState().setSession(session);
    useAuthStore.getState().updateUser({ name: 'Anita' });

    const state = useAuthStore.getState();
    expect(state.user?.name).toBe('Anita');
    expect(state.access).toBe(session.access);
  });

  it('setUserFromOnboarding maps UI slugs to backend fields', () => {
    useAuthStore.getState().setSession(session);
    useAuthStore.getState().setUserFromOnboarding({
      conditions: ['celiaca', 'lactosa'],
      goal: 'mantener',
      age: 30,
      weight: 60,
      height: 165,
      activityLevel: 'leve',
    });

    const u = useAuthStore.getState().user;
    expect(u?.isCeliaca).toBe(true);
    expect(u?.isDiabetica).toBe(false);
    expect(u?.isLactosa).toBe(true);
    expect(u?.fitGoal).toBe('maintain');
    expect(u?.activityLevel).toBe('light');
    expect(u?.weightKg).toBe(60);
    expect(u?.heightCm).toBe(165);
    expect(u?.age).toBe(30);
    expect(u?.onboardingComplete).toBe(true);
  });
});
