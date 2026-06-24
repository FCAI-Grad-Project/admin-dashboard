import { apiFetch } from "./client";

export interface PlatformStats {
  users: {
    total: number;
    active: number;
    suspended: number;
    pending_verification: number;
    new_last_7d: number;
  };
  meals: {
    total: number;
    approved: number;
    pending: number;
    new_last_7d: number;
  };
  ingredients: { total: number };
  reports: { total: number };
  daily_logs: { total: number };
  chat_sessions: { total: number };
  ai_interactions: { total: number; reported: number };
}

interface GrowthBucket {
  date: string;
  count: number;
  cumulative: number;
}

interface MealDistribution {
  total: number;
  distribution: { type: string; count: number; percentage: number }[];
}

export type { MealDistribution };

export async function getStats(): Promise<PlatformStats> {
  return apiFetch<PlatformStats>("/admin/stats");
}

export async function getUserGrowth(days = 14): Promise<number[]> {
  const data = await apiFetch<{ buckets: GrowthBucket[] }>(
    `/admin/analytics/user-growth?granularity=daily&days=${days}`,
  );
  return data.buckets.map((b) => b.cumulative);
}

export async function getMealDistribution(): Promise<MealDistribution> {
  return apiFetch<MealDistribution>("/admin/analytics/meal-distribution");
}

export interface TopMeal {
  name: string;
  report_count: number;
}
export interface ActivityItem {
  text: string;
  created_at: string;
  type: string;
}

export async function getDailyActive(days = 14): Promise<number[]> {
  const data = await apiFetch<{ buckets: { date: string; count: number }[] }>(
    `/admin/analytics/daily-active?days=${days}`,
  );
  return data.buckets.map((b) => b.count);
}

export async function getPublicMeals(days = 14): Promise<number[]> {
  const data = await apiFetch<{ buckets: { date: string; count: number }[] }>(
    `/admin/analytics/public-meals?days=${days}`,
  );
  return data.buckets.map((b) => b.count);
}

export async function getTopReportedMeals(): Promise<TopMeal[]> {
  return apiFetch<TopMeal[]>("/admin/analytics/top-reported-meals?limit=5");
}

export async function getRecentActivity(): Promise<ActivityItem[]> {
  return apiFetch<ActivityItem[]>("/admin/analytics/recent-activity?limit=10");
}
