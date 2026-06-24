import { apiFetch } from "./client";
import type { Meta } from "./client";

export type AuditAction =
  | "USER_CREATED"
  | "USER_SUSPENDED"
  | "USER_UNSUSPENDED"
  | "USER_DELETED"
  | "USER_ROLE_CHANGED"
  | "MEAL_APPROVED"
  | "MEAL_REJECTED"
  | "MEAL_DELETED"
  | "REPORT_RESOLVED"
  | "REPORT_DISMISSED"
  | "INGREDIENT_CREATED"
  | "INGREDIENT_UPDATED"
  | "INGREDIENT_DELETED"
  | "NOTIFICATION_SENT"
  | "EMAIL_SENT";

export interface AuditEntry {
  id: string;
  admin: { name: string; email: string };
  action: AuditAction;
  resource_type: string;
  resource_label: string;
  ip: string;
  created_at: string;
}

export interface ListAuditParams {
  page?: number;
  limit?: number;
  action?: string;
  search?: string;
}

export async function listAuditLogs(
  params: ListAuditParams = {},
): Promise<{ entries: AuditEntry[]; meta: Meta }> {
  const q = new URLSearchParams();
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  if (params.action && params.action !== "all") q.set("action", params.action);
  if (params.search) q.set("search", params.search);
  return apiFetch<{ entries: AuditEntry[]; meta: Meta }>(
    `/admin/audit-logs?${q}`,
  );
}
