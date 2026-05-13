import axios from 'axios';
import { create } from 'zustand';

import { apiClient, apiRoutes } from '@/lib/api';
import type {
  DailyHealthLog,
  DayLog,
  MealEntry,
  MealType,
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
  currentDate: string; // YYYY-MM-DD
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
      set({
        currentDay:  data.data,
        currentDate: useDate,
        isLoading:   false,
      });
    } catch (err) {
      set({
        error: parseErrorDetail(err, 'No pudimos cargar el día.'),
        isLoading: false,
      });
    }
  },

  createEntry: async (mealType, data) => {
    set({ isLoading: true, error: null });
    try {
      const payload: CreateEntryPayload = {
        meal_type: mealType,
        food_name: data.food_name ?? '',
        estimated_calories: data.estimated_calories ?? null,
        protein_g: data.protein_g ?? null,
        carbs_g:   data.carbs_g ?? null,
        fat_g:     data.fat_g ?? null,
        fiber_g:   data.fiber_g ?? null,
        recipe:    data.recipe ?? null,
        notes:     data.notes ?? null,
      };
      await apiClient.post(apiRoutes.diary.entries, payload);
      await get().getDayLog();
    } catch (err) {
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
      // Missing health log is expected; surface a 404 silently.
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
