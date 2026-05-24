import { request, apiRoutes, isApiError } from "@/shared/api";
import {
  mapDayLog,
  mapHealthLog,
  mapHealthWeek,
  mapMealEntry,
  mapWeekSummary,
  mealEntryToBackend,
  healthLogPayloadToBackend,
} from "@/features/diary/mappers/diaryMapper";
import type {
  CreateMealEntryPayload,
  DailyHealthLog,
  DailyHealthLogBackend,
  DayLog,
  DayLogBackend,
  HealthWeek,
  HealthWeekBackend,
  MealEntry,
  MealEntryBackend,
  SaveHealthLogPayload,
  UpdateMealEntryPayload,
  WeekSummary,
  WeekSummaryBackend,
} from "@/features/diary/types/diary";

export const diaryApi = {
  getDayLog(date: string): Promise<DayLog> {
    return request<DayLogBackend>(`${apiRoutes.diary.day}?date=${date}`).then(
      mapDayLog,
    );
  },

  createMealEntry(
    payload: CreateMealEntryPayload,
    idempotencyKey?: string,
  ): Promise<MealEntry> {
    const body = {
      ...mealEntryToBackend(payload),
      ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
    };
    return request<{ data: MealEntryBackend }>(apiRoutes.diary.entries, {
      method: "POST",
      body,
    }).then((r) => mapMealEntry(r.data));
  },

  updateMealEntry(
    id: number,
    payload: UpdateMealEntryPayload,
  ): Promise<MealEntry> {
    return request<{ data: MealEntryBackend }>(apiRoutes.diary.entry(id), {
      method: "PATCH",
      body: mealEntryToBackend(payload),
    }).then((r) => mapMealEntry(r.data));
  },

  deleteMealEntry(id: number): Promise<void> {
    return request<void>(apiRoutes.diary.entry(id), { method: "DELETE" });
  },

  getWeekSummary(): Promise<WeekSummary> {
    return request<WeekSummaryBackend>(apiRoutes.diary.week).then(
      mapWeekSummary,
    );
  },

  async getHealthLog(date: string): Promise<DailyHealthLog | null> {
    try {
      const b = await request<DailyHealthLogBackend>(
        `${apiRoutes.diary.health}?date=${date}`,
      );
      return mapHealthLog(b);
    } catch (err) {
      if (isApiError(err) && err.status === 404) return null;
      throw err;
    }
  },

  getHealthWeek(): Promise<HealthWeek> {
    return request<HealthWeekBackend>(apiRoutes.diary.healthWeek).then(
      mapHealthWeek,
    );
  },

  saveHealthLog(payload: SaveHealthLogPayload): Promise<DailyHealthLog> {
    return request<{ data: DailyHealthLogBackend }>(apiRoutes.diary.health, {
      method: "POST",
      body: healthLogPayloadToBackend(payload),
    }).then((r) => mapHealthLog(r.data));
  },
};
