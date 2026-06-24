import { apiFetch } from "./client";
import type { Meta } from "./client";

export interface UserProfile {
  name: string;
  gender?: string;
  date_of_birth?: string;
}

export interface User {
  id: string;
  email: string;
  role: "USER" | "ADMIN" | "MODERATOR";
  account_status: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
  created_at: string;
  updated_at: string;
  profile: UserProfile | null;
  _count: { created_meals: number; daily_logs: number };
}

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
}

export async function listUsers(
  params: ListUsersParams = {},
): Promise<{ users: User[]; meta: Meta }> {
  const q = new URLSearchParams();
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  if (params.search) q.set("search", params.search);
  if (params.role && params.role !== "all") q.set("role", params.role);
  if (params.status && params.status !== "all") q.set("status", params.status);
  return apiFetch<{ users: User[]; meta: Meta }>(`/admin/users?${q}`);
}

export interface CreateUserPayload {
  email: string;
  name: string;
  role?: "USER" | "ADMIN";
  password: string;
}

export interface CreatedUser {
  id: string;
  email: string;
  role: "USER" | "ADMIN" | "MODERATOR";
  account_status: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
  created_at: string;
}

export async function createUser(
  payload: CreateUserPayload,
): Promise<CreatedUser> {
  return apiFetch<CreatedUser>(`/admin/users`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateUserStatus(
  id: string,
  status: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION",
): Promise<void> {
  await apiFetch<unknown>(`/admin/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function getUserById(id: string): Promise<User> {
  return apiFetch<User>(`/admin/users/${id}`);
}

export async function updateUserRole(
  id: string,
  role: "USER" | "ADMIN",
): Promise<void> {
  await apiFetch<unknown>(`/admin/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export async function deleteUser(id: string): Promise<void> {
  await apiFetch<unknown>(`/admin/users/${id}`, { method: "DELETE" });
}
