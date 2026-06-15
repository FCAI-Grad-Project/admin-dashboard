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

// Endpoints not yet implemented — fall back to mock data (see todo.md)
const MOCK_DAILY_ACTIVE = [
  3.1, 4.8, 3.6, 5.2, 4.1, 6.8, 5.4, 7.9, 5.1, 6.2, 4.7, 7.1, 6.0, 5.6,
];
const MOCK_PUBLIC_MEALS = [
  220, 340, 280, 410, 360, 520, 300, 470, 250, 390, 300, 430, 280, 360,
];
const MOCK_TOP_MEALS: TopMeal[] = [
  { name: "Chicken Rice", report_count: 15 },
  { name: "Keto Bowl", report_count: 10 },
  { name: "Pancake Protein", report_count: 8 },
  { name: "Beef Pasta", report_count: 6 },
  { name: "Oatmeal Berry", report_count: 4 },
];
const MOCK_ACTIVITY: ActivityItem[] = [
  {
    text: "New user registered",
    created_at: new Date().toISOString(),
    type: "info",
  },
  {
    text: 'Meal "Keto Chicken Bowl" approved',
    created_at: new Date().toISOString(),
    type: "success",
  },
  {
    text: 'Meal "High Calorie Shake" rejected',
    created_at: new Date().toISOString(),
    type: "danger",
  },
  {
    text: "User suspended",
    created_at: new Date().toISOString(),
    type: "danger",
  },
  {
    text: "Report resolved",
    created_at: new Date().toISOString(),
    type: "success",
  },
];

export interface TopMeal {
  name: string;
  report_count: number;
}
export interface ActivityItem {
  text: string;
  created_at: string;
  type: "info" | "success" | "danger";
}

export async function getDailyActive(days = 14): Promise<number[]> {
  try {
    const data = await apiFetch<{ buckets: { date: string; count: number }[] }>(
      `/admin/analytics/daily-active?days=${days}`,
    );
    return data.buckets.map((b) => b.count);
  } catch {
    return MOCK_DAILY_ACTIVE;
  }
}

export async function getPublicMeals(days = 14): Promise<number[]> {
  try {
    const data = await apiFetch<{ buckets: { date: string; count: number }[] }>(
      `/admin/analytics/public-meals?days=${days}`,
    );
    return data.buckets.map((b) => b.count);
  } catch {
    return MOCK_PUBLIC_MEALS;
  }
}

export async function getTopReportedMeals(): Promise<TopMeal[]> {
  try {
    return await apiFetch<TopMeal[]>(
      "/admin/analytics/top-reported-meals?limit=5",
    );
  } catch {
    return MOCK_TOP_MEALS;
  }
}

export async function getRecentActivity(): Promise<ActivityItem[]> {
  try {
    return await apiFetch<ActivityItem[]>(
      "/admin/analytics/recent-activity?limit=10",
    );
  } catch {
    return MOCK_ACTIVITY;
  }
}
