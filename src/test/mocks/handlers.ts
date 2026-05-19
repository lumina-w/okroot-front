import { http, HttpResponse } from 'msw';

import { API_BASE_URL } from '@/lib/api';
import type { User } from '@/types/auth';

export const fakeUser: User = {
  id: 'u_1',
  email: 'ana@test.com',
  name: 'Ana',
  conditions: [],
  dietary_restrictions: [],
  tdee_override: null,
};

/** Pretend JWT (header.payload.signature) with exp far in the future. */
function makeAccess(): string {
  const header  = Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600, user_id: 'u_1' }),
  ).toString('base64url');
  return `${header}.${payload}.sig`;
}

export const fakeAccess  = makeAccess();
export const fakeRefresh = 'refresh.token.test';

export const handlers = [
  http.post(`${API_BASE_URL}/auth/login/`, async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    if (body?.email === 'ana@test.com' && body?.password === 'good-pass') {
      return HttpResponse.json({
        access: fakeAccess,
        refresh: fakeRefresh,
        user: fakeUser,
      });
    }
    return HttpResponse.json({ detail: 'Credenciales inválidas.' }, { status: 401 });
  }),

  http.post(`${API_BASE_URL}/auth/register/`, async ({ request }) => {
    const body = (await request.json()) as { email?: string; name?: string; password?: string };
    if (body?.email === 'dup@test.com') {
      return HttpResponse.json(
        { error: 'Email ya existe', detail: { email: ['Already in use'] } },
        { status: 400 },
      );
    }
    if (body?.password && body.password.length < 8) {
      return HttpResponse.json(
        { error: 'Contraseña muy corta', detail: { password: ['Mínimo 8 caracteres'] } },
        { status: 400 },
      );
    }
    return HttpResponse.json(
      {
        access: fakeAccess,
        refresh: fakeRefresh,
        user: { ...fakeUser, email: body?.email ?? fakeUser.email, name: body?.name ?? fakeUser.name },
      },
      { status: 201 },
    );
  }),

  http.post(`${API_BASE_URL}/auth/refresh/`, async ({ request }) => {
    const body = (await request.json()) as { refresh?: string };
    if (body?.refresh === fakeRefresh) {
      return HttpResponse.json({ access: makeAccess(), refresh: fakeRefresh });
    }
    return HttpResponse.json({ detail: 'Token invalid', code: 'token_not_valid' }, { status: 401 });
  }),

  http.post(`${API_BASE_URL}/auth/logout/`, () => new HttpResponse(null, { status: 204 })),

  http.get(`${API_BASE_URL}/auth/me/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return HttpResponse.json(fakeUser);
  }),
];
