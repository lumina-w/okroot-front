/**
 * Single source of truth for backend endpoint paths, grouped by domain.
 *
 * `CheckoutProvider` is inlined here (rather than imported from the payments
 * feature) so this shared module never depends on a feature.
 */
type CheckoutProvider = 'mercadopago' | 'stripe';

export const apiRoutes = {
  auth: {
    register: '/auth/register/',
    login: '/auth/login/',
    refresh: '/auth/refresh/',
    logout: '/auth/logout/',
    me: '/auth/me/',
    profile: '/auth/profile/',
    onboarding: '/auth/onboarding/',
  },
  meals: {
    list: '/meals/',
    detail: (id: string) => `/meals/${id}/`,
  },
  diary: {
    day: '/diary/day/',
    entries: '/diary/entries/',
    entry: (id: number) => `/diary/entries/${id}/`,
    week: '/diary/week/',
    health: '/diary/health/',
    healthWeek: '/diary/health/week/',
  },
  recipes: {
    list: '/recipes/',
    detail: (id: number) => `/recipes/${id}/`,
    favorite: (id: number) => `/recipes/${id}/favorite/`,
    shoppingList: '/recipes/shopping-list/',
    shoppingItems: '/recipes/shopping-list/items/',
  },
  scanner: {
    analyze: '/scanner/analyze/',
    history: '/scanner/history/',
    historyDetail: (id: number | string) => `/scanner/history/${id}/`,
  },
  insights: {
    weekly: '/insights/weekly/',
    streak: '/insights/streak/',
    glycemic: '/insights/glycemic/',
    water: '/insights/water/',
  },
  triggers: {
    list: '/auth/triggers/',
    add:  '/auth/triggers/',
    detail: (id: number) => `/auth/triggers/${id}/`,
  },
  sync: {
    batch: '/sync/batch/',
  },
  payments: {
    subscription: '/payments/subscription/',
    plans: '/payments/plans/',
    checkout: (provider: CheckoutProvider) => `/payments/checkout/${provider}/`,
  },
} as const;
