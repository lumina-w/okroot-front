/* Centralized backend ⇄ UI label maps for enums returned by the API.
 *
 * The forward maps go backend code → user-facing Spanish label.
 * The reverse maps go user-facing Spanish label → backend code, useful
 * when a form stores labels (e.g. <select>) and needs to be POSTed.
 */

export const FIT_GOAL_MAP: Record<string, string> = {
  none:         'Sin objetivo específico',
  reduce_fat:   'Bajar de peso',
  build_muscle: 'Ganar músculo',
  maintain:     'Mantener peso',
};

export const ACTIVITY_LEVEL_MAP: Record<string, string> = {
  sedentary:         'Sedentaria (poco movimiento)',
  lightly_active:    'Ligeramente activa (1-3 días/semana)',
  moderately_active: 'Moderadamente activa (3-5 días/semana)',
  very_active:       'Muy activa (6-7 días/semana)',
  extra_active:      'Extremadamente activa (deporte intenso)',
};

export const FIT_GOAL_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(FIT_GOAL_MAP).map(([k, v]) => [v, k]),
);

export const ACTIVITY_LEVEL_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(ACTIVITY_LEVEL_MAP).map(([k, v]) => [v, k]),
);
