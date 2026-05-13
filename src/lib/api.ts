export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

export const apiRoutes = {
  auth: {
    signIn: '/auth/sign-in',
    signOut: '/auth/sign-out',
    me: '/auth/me',
  },
  diary: {
    list: '/diary',
    detail: (id: string) => `/diary/${id}`,
  },
  recipes: {
    list: '/recipes',
    detail: (id: string) => `/recipes/${id}`,
  },
  scanner: {
    analyze: '/scanner/analyze',
  },
} as const;
