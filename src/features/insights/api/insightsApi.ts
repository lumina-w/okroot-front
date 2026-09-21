import { request, apiRoutes } from "@/shared/api";
import {
  mapFavoritesShoppingList,
  mapGlycemicSummary,
  mapStreak,
  mapWaterLog,
  mapWeeklySummary,
} from "@/features/insights/mappers/insightsMapper";
import type {
  FavoritesShoppingList,
  FavoritesShoppingListBackend,
  GlycemicSummary,
  GlycemicSummaryBackend,
  Streak,
  StreakBackend,
  WaterLog,
  WaterLogBackend,
  WeeklySummary,
  WeeklySummaryBackend,
} from "@/features/insights/types/insights";

export const insightsApi = {
  getWeekly(weekAnchor?: string): Promise<WeeklySummary> {
    const qs = weekAnchor ? `?week=${weekAnchor}` : "";
    return request<WeeklySummaryBackend>(
      `${apiRoutes.insights.weekly}${qs}`,
    ).then(mapWeeklySummary);
  },

  getStreak(): Promise<Streak> {
    return request<StreakBackend>(apiRoutes.insights.streak).then(mapStreak);
  },

  getGlycemic(weekAnchor?: string): Promise<GlycemicSummary> {
    const qs = weekAnchor ? `?week=${weekAnchor}` : "";
    return request<GlycemicSummaryBackend>(
      `${apiRoutes.insights.glycemic}${qs}`,
    ).then(mapGlycemicSummary);
  },

  getWaterLog(): Promise<WaterLog> {
    return request<WaterLogBackend>(apiRoutes.insights.water).then(mapWaterLog);
  },

  updateWaterLog(glasses: number): Promise<WaterLog> {
    const clamped = Math.max(0, Math.min(8, glasses));
    return request<WaterLogBackend>(apiRoutes.insights.water, {
      method: "PATCH",
      body: { glasses: clamped },
    }).then(mapWaterLog);
  },

  getFavoritesShoppingList(): Promise<FavoritesShoppingList> {
    return request<FavoritesShoppingListBackend>(
      apiRoutes.insights.shoppingList,
    ).then(mapFavoritesShoppingList);
  },
};
