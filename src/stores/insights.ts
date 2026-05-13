import axios from 'axios';
import { create } from 'zustand';

import { apiClient, apiRoutes } from '@/lib/api';
import type {
  GlycemicData,
  StreakData,
  WaterLog,
  WeeklySummary,
} from '@/types';

interface InsightsResponse<T> { data: T }

function parseErrorDetail(err: unknown, fallback: string): string {
  if (!axios.isAxiosError(err)) return fallback;
  if (!err.response) return 'Error de conexión. Verificá tu internet.';
  const detail = (err.response.data as { detail?: string } | undefined)?.detail;
  return detail ?? fallback;
}

interface InsightsState {
  weekly: WeeklySummary | null;
  weeklyLoading: boolean;
  weeklyError: string | null;

  streak: StreakData | null;
  streakLoading: boolean;

  /** `null` after a 403 — means "not a diabetic account". */
  glycemic: GlycemicData | null;
  glycemicLoading: boolean;
  glycemicError: string | null;

  water: WaterLog | null;
  waterLoading: boolean;
  waterError: string | null;
}

interface InsightsActions {
  getWeeklySummary: () => Promise<void>;
  getStreak: () => Promise<void>;
  getGlycemic: () => Promise<void>;
  getWaterLog: () => Promise<void>;
  updateWaterLog: (glasses: number) => Promise<void>;
  clearError: () => void;
}

export const useInsightsStore = create<InsightsState & InsightsActions>((set, get) => ({
  weekly: null,
  weeklyLoading: false,
  weeklyError: null,

  streak: null,
  streakLoading: false,

  glycemic: null,
  glycemicLoading: false,
  glycemicError: null,

  water: null,
  waterLoading: false,
  waterError: null,

  getWeeklySummary: async () => {
    set({ weeklyLoading: true, weeklyError: null });
    try {
      const { data } = await apiClient.get<InsightsResponse<WeeklySummary>>(
        apiRoutes.insights.weekly,
      );
      set({ weekly: data.data, weeklyLoading: false });
    } catch (err) {
      set({
        weeklyError: parseErrorDetail(err, 'No pudimos cargar el resumen.'),
        weeklyLoading: false,
      });
    }
  },

  getStreak: async () => {
    set({ streakLoading: true });
    try {
      const { data } = await apiClient.get<InsightsResponse<StreakData>>(
        apiRoutes.insights.streak,
      );
      set({ streak: data.data, streakLoading: false });
    } catch {
      // Streak is best-effort — surface nothing on failure.
      set({ streakLoading: false });
    }
  },

  getGlycemic: async () => {
    set({ glycemicLoading: true, glycemicError: null });
    try {
      const { data } = await apiClient.get<InsightsResponse<GlycemicData>>(
        apiRoutes.insights.glycemic,
      );
      set({ glycemic: data.data, glycemicLoading: false });
    } catch (err) {
      // 403 = endpoint exists but user isn't diabetic. Silent.
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        set({ glycemic: null, glycemicLoading: false });
        return;
      }
      set({
        glycemicError: parseErrorDetail(err, 'No pudimos cargar tus glucosas.'),
        glycemicLoading: false,
      });
    }
  },

  getWaterLog: async () => {
    set({ waterLoading: true, waterError: null });
    try {
      const { data } = await apiClient.get<InsightsResponse<WaterLog>>(
        apiRoutes.insights.water,
      );
      set({ water: data.data, waterLoading: false });
    } catch (err) {
      set({
        waterError: parseErrorDetail(err, 'No pudimos cargar tu registro de agua.'),
        waterLoading: false,
      });
    }
  },

  updateWaterLog: async (glasses) => {
    // Guard: backend likely enforces a similar range, but reject obvious
    // garbage client-side to avoid a round-trip + 400.
    if (!Number.isFinite(glasses) || glasses < 0 || glasses > 20) {
      set({ waterError: 'Vasos debe estar entre 0 y 20.' });
      return;
    }

    // Optimistic update — flip the count immediately, roll back on error.
    const prev = get().water;
    if (prev) {
      const projectedPercentage =
        prev.goal > 0 ? Math.round((glasses / prev.goal) * 100) : prev.percentage;
      set({
        water: {
          ...prev,
          glasses,
          percentage: projectedPercentage,
          goal_reached: glasses >= prev.goal,
        },
        waterError: null,
      });
    } else {
      set({ waterError: null });
    }

    try {
      const { data } = await apiClient.patch<InsightsResponse<WaterLog>>(
        apiRoutes.insights.water,
        { glasses },
      );
      set({ water: data.data });
    } catch (err) {
      set({
        water: prev,
        waterError: parseErrorDetail(err, 'No pudimos guardar el registro de agua.'),
      });
    }
  },

  clearError: () =>
    set({ weeklyError: null, glycemicError: null, waterError: null }),
}));
