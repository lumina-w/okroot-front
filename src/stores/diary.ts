import axios from 'axios';
import { create } from 'zustand';

import { apiClient, apiRoutes } from '@/lib/api';
import { addPendingOp, db, generateIdempotencyKey } from '@/lib/db';
import { connectivityManager } from '@/lib/connectivity';
import type {
  DailyHealthLog,
  DayLog,
  MealEntry,
  MealType,
  StoredMeal,
  WeekSummary,
} from '@/types';

/* ── Helpers ──────────────────────────────────────────────── */

function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseErrorDetail(err: unknown, fallback: string): string {
  if (!axios.isAxiosError(err)) return fallback;
  if (!err.response) return 'Error de conexión. Verificá tu internet.';
  const detail = (err.response.data as { detail?: string } | undefined)?.detail;
  return detail ?? fallback;
}

function storedMealToEntry(m: StoredMeal): MealEntry {
  return {
    id: m.backend_id ?? -(m.id ?? 0),
    meal_type: m.meal_type,
    food_name: m.food_name,
    estimated_calories: m.estimated_calories ?? null,
    protein_g: m.protein_g ?? null,
    carbs_g: m.carbs_g ?? null,
    fat_g: m.fat_g ?? null,
    fiber_g: m.fiber_g ?? null,
    recipe: m.recipe ?? null,
    notes: m.notes ?? null,
    idempotency_key: m.idempotency_key,
    synced_at: m.synced_at,
    created_at: m.created_at,
  };
}

async function buildOfflineDay(date: string, base?: DayLog | null): Promise<DayLog> {
  const stored = await db.meals.filter((m) => m.synced === false).toArray();
  const pendingEntries = stored.map(storedMealToEntry);

  const baseEntries = base?.entries ?? [];
  const existingKeys = new Set(
    baseEntries.map((e) => e.idempotency_key).filter(Boolean) as string[],
  );
  const merged: MealEntry[] = [
    ...baseEntries,
    ...pendingEntries.filter((e) => !e.idempotency_key || !existingKeys.has(e.idempotency_key)),
  ];

  const sum = (key: keyof Pick<MealEntry, 'estimated_calories' | 'protein_g' | 'carbs_g' | 'fat_g' | 'fiber_g'>) =>
    merged.reduce((acc, e) => acc + (Number(e[key] ?? 0) || 0), 0);

  return {
    ...(base ?? {}),
    date,
    entries: merged,
    total_calories: base?.total_calories != null
      ? base.total_calories + pendingEntries.reduce((a, e) => a + (Number(e.estimated_calories ?? 0) || 0), 0)
      : sum('estimated_calories'),
    total_protein: base?.total_protein != null
      ? base.total_protein + pendingEntries.reduce((a, e) => a + (Number(e.protein_g ?? 0) || 0), 0)
      : sum('protein_g'),
    total_carbs: base?.total_carbs != null
      ? base.total_carbs + pendingEntries.reduce((a, e) => a + (Number(e.carbs_g ?? 0) || 0), 0)
      : sum('carbs_g'),
    total_fat: base?.total_fat != null
      ? base.total_fat + pendingEntries.reduce((a, e) => a + (Number(e.fat_g ?? 0) || 0), 0)
      : sum('fat_g'),
    total_fiber: base?.total_fiber != null
      ? base.total_fiber + pendingEntries.reduce((a, e) => a + (Number(e.fiber_g ?? 0) || 0), 0)
      : sum('fiber_g'),
  };
}

/* ── Response shapes ──────────────────────────────────────── */

interface DayResponse       { data: DayLog }
interface HealthResponse    { data: DailyHealthLog }
interface WeekResponse      { data: WeekSummary }

type CreateEntryPayload = Omit<MealEntry, 'id' | 'day_log' | 'created_at' | 'synced_at'>;
type UpdateEntryPayload = Partial<Omit<MealEntry, 'id' | 'day_log' | 'created_at' | 'synced_at'>>;
type HealthLogPayload   = Partial<Omit<DailyHealthLog, 'id' | 'user' | 'created_at'>> & { date?: string };

/* ── Store ────────────────────────────────────────────────── */

interface DiaryState {
  currentDay: DayLog | null;
  currentDate: string;
  isLoading: boolean;
  error: string | null;

  currentHealthLog: DailyHealthLog | null;
  healthLoading: boolean;

  weekSummary: WeekSummary | null;
  weekLoading: boolean;
}

interface DiaryActions {
  getDayLog: (date?: string) => Promise<void>;
  createEntry: (mealType: MealType, data: Partial<MealEntry>) => Promise<void>;
  updateEntry: (entryId: number, data: UpdateEntryPayload) => Promise<void>;
  deleteEntry: (entryId: number) => Promise<void>;
  getWeekSummary: () => Promise<void>;
  getHealthLog: (date?: string) => Promise<void>;
  saveHealthLog: (data: HealthLogPayload) => Promise<void>;
  setCurrentDate: (date: string) => void;
  clearError: () => void;
}

export const useDiaryStore = create<DiaryState & DiaryActions>((set, get) => ({
  currentDay: null,
  currentDate: todayIso(),
  isLoading: false,
  error: null,

  currentHealthLog: null,
  healthLoading: false,

  weekSummary: null,
  weekLoading: false,

  getDayLog: async (date) => {
    const useDate = date ?? get().currentDate;
    set({ isLoading: true, error: null });
    try {
      const { data } = await apiClient.get<DayResponse>(apiRoutes.diary.day, {
        params: { date: useDate },
      });
      const merged = await buildOfflineDay(useDate, data.data);
      set({ currentDay: merged, currentDate: useDate, isLoading: false });
    } catch (err) {
      const offline = !connectivityManager.isOnline() ||
        (axios.isAxiosError(err) && !err.response);
      if (offline) {
        const merged = await buildOfflineDay(useDate, null);
        set({ currentDay: merged, currentDate: useDate, isLoading: false });
        return;
      }
      set({
        error: parseErrorDetail(err, 'No pudimos cargar el día.'),
        isLoading: false,
      });
    }
  },

  createEntry: async (mealType, data) => {
    set({ isLoading: true, error: null });
    const idempotencyKey = generateIdempotencyKey();
    const body: CreateEntryPayload & { idempotency_key: string } = {
      meal_type: mealType,
      food_name: data.food_name ?? '',
      estimated_calories: data.estimated_calories ?? null,
      protein_g: data.protein_g ?? null,
      carbs_g:   data.carbs_g ?? null,
      fat_g:     data.fat_g ?? null,
      fiber_g:   data.fiber_g ?? null,
      recipe:    data.recipe ?? null,
      notes:     data.notes ?? null,
      idempotency_key: idempotencyKey,
    };

    try {
      const { data: res } = await apiClient.post<{ data: MealEntry }>(
        apiRoutes.diary.entries,
        body,
      );
      const now = new Date().toISOString();
      await db.meals.add({
        backend_id: res.data.id,
        meal_type: mealType,
        food_name: body.food_name,
        estimated_calories: body.estimated_calories,
        protein_g: body.protein_g,
        carbs_g: body.carbs_g,
        fat_g: body.fat_g,
        fiber_g: body.fiber_g,
        recipe: body.recipe,
        notes: body.notes,
        idempotency_key: idempotencyKey,
        synced: true,
        synced_at: now,
        created_at: now,
      });
      await get().getDayLog();
    } catch (err) {
      const offline = !connectivityManager.isOnline() ||
        (axios.isAxiosError(err) && !err.response);

      if (offline) {
        const now = new Date().toISOString();
        await db.meals.add({
          meal_type: mealType,
          food_name: body.food_name,
          estimated_calories: body.estimated_calories,
          protein_g: body.protein_g,
          carbs_g: body.carbs_g,
          fat_g: body.fat_g,
          fiber_g: body.fiber_g,
          recipe: body.recipe,
          notes: body.notes,
          idempotency_key: idempotencyKey,
          synced: false,
          created_at: now,
        });
        await addPendingOp('meal', 'create', {
          meal_type: body.meal_type,
          food_name: body.food_name,
          estimated_calories: body.estimated_calories,
          protein_g: body.protein_g,
          carbs_g: body.carbs_g,
          fat_g: body.fat_g,
          fiber_g: body.fiber_g,
          recipe: body.recipe,
          notes: body.notes,
        }, idempotencyKey);

        const merged = await buildOfflineDay(get().currentDate, get().currentDay);
        set({
          currentDay: merged,
          error: 'Sin conexión. Se sincronizará cuando vuelvas online.',
          isLoading: false,
        });
        return;
      }

      set({
        error: parseErrorDetail(err, 'No pudimos guardar la entrada.'),
        isLoading: false,
      });
    }
  },

  updateEntry: async (entryId, data) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.patch(apiRoutes.diary.entryDetail(entryId), data);
      await get().getDayLog();
    } catch (err) {
      set({
        error: parseErrorDetail(err, 'No pudimos actualizar la entrada.'),
        isLoading: false,
      });
    }
  },

  deleteEntry: async (entryId) => {
    try {
      await apiClient.delete(apiRoutes.diary.entryDetail(entryId));
      await get().getDayLog();
    } catch (err) {
      set({ error: parseErrorDetail(err, 'No pudimos eliminar la entrada.') });
    }
  },

  getWeekSummary: async () => {
    set({ weekLoading: true, error: null });
    try {
      const { data } = await apiClient.get<WeekResponse>(apiRoutes.diary.week);
      set({ weekSummary: data.data, weekLoading: false });
    } catch (err) {
      set({
        error: parseErrorDetail(err, 'No pudimos cargar la semana.'),
        weekLoading: false,
      });
    }
  },

  getHealthLog: async (date) => {
    const useDate = date ?? get().currentDate;
    set({ healthLoading: true, error: null });
    try {
      const { data } = await apiClient.get<HealthResponse>(apiRoutes.diary.health, {
        params: { date: useDate },
      });
      set({ currentHealthLog: data.data, healthLoading: false });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        set({ currentHealthLog: null, healthLoading: false });
        return;
      }
      set({
        error: parseErrorDetail(err, 'No pudimos cargar tu registro de salud.'),
        healthLoading: false,
      });
    }
  },

  saveHealthLog: async (data) => {
    set({ healthLoading: true, error: null });
    try {
      const payload: HealthLogPayload = { date: get().currentDate, ...data };
      const { data: res } = await apiClient.post<HealthResponse>(
        apiRoutes.diary.health,
        payload,
      );
      set({ currentHealthLog: res.data, healthLoading: false });
    } catch (err) {
      set({
        error: parseErrorDetail(err, 'No pudimos guardar tu registro de salud.'),
        healthLoading: false,
      });
    }
  },

  setCurrentDate: (date) => set({ currentDate: date }),
  clearError:     () => set({ error: null }),
}));
