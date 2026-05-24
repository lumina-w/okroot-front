import type {
  GlycemicDay,
  GlycemicDayBackend,
  GlycemicSummary,
  GlycemicSummaryBackend,
  Streak,
  StreakBackend,
  WaterLog,
  WaterLogBackend,
  WeeklyDay,
  WeeklyDayBackend,
  WeeklySummary,
  WeeklySummaryBackend,
} from '@/features/insights/types/insights';

function mapWeeklyDay(b: WeeklyDayBackend): WeeklyDay {
  return {
    date:           b.date,
    totalCalories:  b.total_calories,
    totalProtein:   b.total_protein,
    skinStatus:     b.skin_status ?? null,
    glucoseMgDl:    b.glucose_mg_dl ?? null,
  };
}

export function mapWeeklySummary(b: WeeklySummaryBackend): WeeklySummary {
  return {
    dateFrom:               b.date_from,
    dateTo:                 b.date_to,
    days:                   (b.days ?? []).map(mapWeeklyDay),
    avgCalories:            b.avg_calories,
    avgProtein:             b.avg_protein,
    avgCarbs:               b.avg_carbs,
    avgFat:                 b.avg_fat,
    avgFiber:               b.avg_fiber,
    daysOnTargetCalories:   b.days_on_target_calories,
    daysOnTargetProtein:    b.days_on_target_protein,
    daysLogged:             b.days_logged,
    currentStreak:          b.current_streak,
    alerts:                 b.alerts ?? [],
    skinAlert:              b.skin_alert
      ? {
          daysCount: b.skin_alert.days_count,
          topFoods:  b.skin_alert.top_foods ?? [],
          message:   b.skin_alert.message,
        }
      : null,
    avgGlucose:             b.avg_glucose ?? null,
  };
}

export function mapStreak(b: StreakBackend): Streak {
  return {
    currentStreak: b.current_streak,
    longestStreak: b.longest_streak,
    lastLogged:    b.last_logged ?? null,
  };
}

function mapGlycemicDay(b: GlycemicDayBackend): GlycemicDay {
  return {
    date:           b.date,
    estimatedGl:    b.estimated_gl,
    classification: b.classification,
    totalCarbsG:    b.total_carbs_g,
    hasRecipeData:  b.has_recipe_data,
  };
}

export function mapGlycemicSummary(b: GlycemicSummaryBackend): GlycemicSummary {
  return {
    days:                  (b.days ?? []).map(mapGlycemicDay),
    weeklyAvgGl:           b.weekly_avg_gl,
    weeklyClassification:  b.weekly_classification,
    alert:                 b.alert ?? null,
  };
}

export function mapWaterLog(b: WaterLogBackend): WaterLog {
  return {
    id:           b.id,
    date:         b.date,
    glasses:      b.glasses,
    goalReached:  b.goal_reached,
    percentage:   b.percentage,
  };
}
