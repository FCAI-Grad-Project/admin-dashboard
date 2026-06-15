import { apiFetch } from "./client";
import type { Meta } from "./client";

export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
export type MealStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Meal {
  id: string;
  name: string;
  type: MealType;
  status: MealStatus;
  created_by: { id: string; name: string; email: string };
  created_at: string;
  calories: number;
  ingredients_count: number;
  is_public: boolean;
}

export interface ListMealsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
}

const MOCK: Meal[] = [
  {
    id: "1",
    name: "Chicken Caesar Salad",
    type: "LUNCH",
    status: "PENDING",
    created_by: { id: "u1", name: "John Doe", email: "john@example.com" },
    created_at: new Date(Date.now() - 3_600_000).toISOString(),
    calories: 420,
    ingredients_count: 6,
    is_public: true,
  },
  {
    id: "2",
    name: "Protein Oatmeal Bowl",
    type: "BREAKFAST",
    status: "PENDING",
    created_by: { id: "u2", name: "Sarah Lee", email: "sarah@example.com" },
    created_at: new Date(Date.now() - 7_200_000).toISOString(),
    calories: 380,
    ingredients_count: 5,
    is_public: true,
  },
  {
    id: "3",
    name: "Quinoa Buddha Bowl",
    type: "LUNCH",
    status: "PENDING",
    created_by: { id: "u7", name: "Alice Kim", email: "alice@example.com" },
    created_at: new Date(Date.now() - 1_800_000).toISOString(),
    calories: 480,
    ingredients_count: 9,
    is_public: true,
  },
  {
    id: "4",
    name: "Salmon & Roasted Veggies",
    type: "DINNER",
    status: "PENDING",
    created_by: { id: "u8", name: "David Park", email: "david@example.com" },
    created_at: new Date(Date.now() - 5_400_000).toISOString(),
    calories: 520,
    ingredients_count: 6,
    is_public: true,
  },
  {
    id: "5",
    name: "Keto Beef Stir Fry",
    type: "DINNER",
    status: "APPROVED",
    created_by: { id: "u3", name: "Mike Chen", email: "mike@example.com" },
    created_at: new Date(Date.now() - 86_400_000).toISOString(),
    calories: 650,
    ingredients_count: 8,
    is_public: true,
  },
  {
    id: "6",
    name: "Greek Yogurt Parfait",
    type: "SNACK",
    status: "APPROVED",
    created_by: { id: "u4", name: "Emma Wilson", email: "emma@example.com" },
    created_at: new Date(Date.now() - 172_800_000).toISOString(),
    calories: 220,
    ingredients_count: 4,
    is_public: true,
  },
  {
    id: "7",
    name: "Avocado Toast",
    type: "BREAKFAST",
    status: "APPROVED",
    created_by: { id: "u5", name: "Tom Brown", email: "tom@example.com" },
    created_at: new Date(Date.now() - 259_200_000).toISOString(),
    calories: 310,
    ingredients_count: 4,
    is_public: true,
  },
  {
    id: "8",
    name: "Turkey Wrap",
    type: "LUNCH",
    status: "APPROVED",
    created_by: { id: "u10", name: "James Smith", email: "james@example.com" },
    created_at: new Date(Date.now() - 518_400_000).toISOString(),
    calories: 350,
    ingredients_count: 5,
    is_public: true,
  },
  {
    id: "9",
    name: "Chocolate Protein Shake",
    type: "SNACK",
    status: "APPROVED",
    created_by: { id: "u9", name: "Lisa Wang", email: "lisa@example.com" },
    created_at: new Date(Date.now() - 432_000_000).toISOString(),
    calories: 280,
    ingredients_count: 3,
    is_public: true,
  },
  {
    id: "10",
    name: "Suspicious High-Cal Burger",
    type: "LUNCH",
    status: "REJECTED",
    created_by: { id: "u6", name: "Anonymous", email: "anon@example.com" },
    created_at: new Date(Date.now() - 345_600_000).toISOString(),
    calories: 1800,
    ingredients_count: 7,
    is_public: false,
  },
  {
    id: "11",
    name: "Overnight Oats",
    type: "BREAKFAST",
    status: "APPROVED",
    created_by: { id: "u11", name: "Nina Patel", email: "nina@example.com" },
    created_at: new Date(Date.now() - 604_800_000).toISOString(),
    calories: 340,
    ingredients_count: 6,
    is_public: true,
  },
  {
    id: "12",
    name: "Veggie Stir Fry",
    type: "DINNER",
    status: "REJECTED",
    created_by: { id: "u12", name: "Omar Hassan", email: "omar@example.com" },
    created_at: new Date(Date.now() - 691_200_000).toISOString(),
    calories: 290,
    ingredients_count: 8,
    is_public: false,
  },
];

// NOTE: The admin meals endpoints are served with mock data for now. The live
// `/admin/meals` API returns a payload shape the table can't render yet (and
// rejects the dashboard token with 401, which triggers a full page reload).
// Re-enable the `apiFetch` calls below once the backend contract is finalized.
const USE_MOCK = true;

export async function listMeals(
  params: ListMealsParams = {},
): Promise<{ meals: Meal[]; meta: Meta }> {
  if (!USE_MOCK) {
    const q = new URLSearchParams();
    if (params.page) q.set("page", String(params.page));
    if (params.limit) q.set("limit", String(params.limit));
    if (params.search) q.set("search", params.search);
    if (params.status && params.status !== "all")
      q.set("status", params.status);
    if (params.type && params.type !== "all") q.set("type", params.type);
    return apiFetch<{ meals: Meal[]; meta: Meta }>(`/admin/meals?${q}`);
  }

  let filtered = [...MOCK];
  if (params.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.created_by.name.toLowerCase().includes(q),
    );
  }
  if (params.status && params.status !== "all")
    filtered = filtered.filter((m) => m.status === params.status);
  if (params.type && params.type !== "all")
    filtered = filtered.filter((m) => m.type === params.type);

  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const start = (page - 1) * limit;
  return {
    meals: filtered.slice(start, start + limit),
    meta: {
      page,
      limit,
      total: filtered.length,
      total_pages: Math.max(1, Math.ceil(filtered.length / limit)),
      has_next: start + limit < filtered.length,
      has_prev: page > 1,
    },
  };
}

export async function approveMeal(id: string): Promise<void> {
  if (USE_MOCK) return;
  try {
    await apiFetch<unknown>(`/admin/meals/${id}/approve`, { method: "PATCH" });
  } catch {
    /* mock */
  }
}

export async function rejectMeal(id: string): Promise<void> {
  if (USE_MOCK) return;
  try {
    await apiFetch<unknown>(`/admin/meals/${id}/reject`, { method: "PATCH" });
  } catch {
    /* mock */
  }
}

export async function deleteMeal(id: string): Promise<void> {
  if (USE_MOCK) return;
  try {
    await apiFetch<unknown>(`/admin/meals/${id}`, { method: "DELETE" });
  } catch {
    /* mock */
  }
}
