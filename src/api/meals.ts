import { apiFetch } from "./client";
import type { Meta } from "./client";

export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
export type MealStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Meal {
  id: string;
  name: string;
  type: MealType;
  status: MealStatus;
  // The list endpoint returns the creator's id (or null for system/seed meals),
  // not a full user object. Name/email are only available via the detail endpoint.
  created_by: string | null;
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

// The backend `/admin/meals` endpoint filters by boolean flags, not by the
// dashboard's 3-state status enum. Map status → flags as best-effort. Note:
// PENDING omits never-submitted private meals and REJECTED also matches pending
// private meals — the backend has no precise `status` filter yet (see todo.md).
function applyStatusFilter(q: URLSearchParams, status: string): void {
  switch (status) {
    case "APPROVED":
      q.set("is_public", "true");
      q.set("is_approved", "true");
      break;
    case "PENDING":
      q.set("is_public_requested", "true");
      break;
    case "REJECTED":
      q.set("is_public", "false");
      break;
  }
}

export async function listMeals(
  params: ListMealsParams = {},
): Promise<{ meals: Meal[]; meta: Meta }> {
  const q = new URLSearchParams();
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  if (params.search) q.set("search", params.search);
  if (params.status && params.status !== "all")
    applyStatusFilter(q, params.status);
  if (params.type && params.type !== "all") q.set("type", params.type);
  return apiFetch<{ meals: Meal[]; meta: Meta }>(`/admin/meals?${q}`);
}

export async function approveMeal(id: string): Promise<void> {
  await apiFetch<unknown>(`/admin/meals/${id}/approve`, {
    method: "PATCH",
    body: JSON.stringify({ is_public: true, is_approved: true }),
  });
}

export async function rejectMeal(id: string, reason?: string): Promise<void> {
  await apiFetch<unknown>(`/admin/meals/${id}/reject`, {
    method: "PATCH",
    body: JSON.stringify(reason ? { rejection_reason: reason } : {}),
  });
}

export async function deleteMeal(id: string): Promise<void> {
  await apiFetch<unknown>(`/admin/meals/${id}`, { method: "DELETE" });
}
