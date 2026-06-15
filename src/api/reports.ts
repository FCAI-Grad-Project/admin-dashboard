import { apiFetch } from "./client";
import type { Meta } from "./client";

export interface Report {
  user_id: string;
  meal_id: string;
  reason: string;
  created_at: string;
  status?: "OPEN" | "RESOLVED" | "DISMISSED";
  meal: { id: string; name: string };
  user: { id: string; email: string };
}

export interface ListReportsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export async function listReports(
  params: ListReportsParams = {},
): Promise<{ reports: Report[]; meta: Meta }> {
  const q = new URLSearchParams();
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  if (params.search) q.set("search", params.search);
  if (params.status && params.status !== "all") q.set("status", params.status);
  return apiFetch<{ reports: Report[]; meta: Meta }>(`/admin/reports?${q}`);
}

export async function resolveReport(
  userId: string,
  mealId: string,
): Promise<void> {
  try {
    await apiFetch<unknown>(`/admin/reports/${userId}/${mealId}`, {
      method: "PATCH",
      body: JSON.stringify({ action: "resolve" }),
    });
  } catch {
    // Endpoint not yet implemented — see todo.md
  }
}

export async function dismissReport(
  userId: string,
  mealId: string,
): Promise<void> {
  await apiFetch<unknown>(`/admin/reports/${userId}/${mealId}`, {
    method: "DELETE",
  });
}
