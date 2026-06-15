import { apiFetch } from "./client";
import type { Meta } from "./client";

export type AuditAction =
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
  | "EMAIL_SENT"
  | "SETTINGS_UPDATED";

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

function ago(ms: number): string {
  return new Date(Date.now() - ms).toISOString();
}

const MOCK: AuditEntry[] = [
  {
    id: "a1",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "MEAL_APPROVED",
    resource_type: "Meal",
    resource_label: "Keto Beef Stir Fry",
    ip: "192.168.1.10",
    created_at: ago(900_000),
  },
  {
    id: "a2",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "MEAL_REJECTED",
    resource_type: "Meal",
    resource_label: "High-Cal Burger",
    ip: "192.168.1.10",
    created_at: ago(1_800_000),
  },
  {
    id: "a3",
    admin: { name: "Moderator", email: "mod@fitbite.com" },
    action: "REPORT_RESOLVED",
    resource_type: "Report",
    resource_label: "Report #48",
    ip: "10.0.0.4",
    created_at: ago(3_600_000),
  },
  {
    id: "a4",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "USER_SUSPENDED",
    resource_type: "User",
    resource_label: "anon@example.com",
    ip: "192.168.1.10",
    created_at: ago(7_200_000),
  },
  {
    id: "a5",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "NOTIFICATION_SENT",
    resource_type: "Notification",
    resource_label: "System Update Alert",
    ip: "192.168.1.10",
    created_at: ago(14_400_000),
  },
  {
    id: "a6",
    admin: { name: "Moderator", email: "mod@fitbite.com" },
    action: "REPORT_DISMISSED",
    resource_type: "Report",
    resource_label: "Report #47",
    ip: "10.0.0.4",
    created_at: ago(21_600_000),
  },
  {
    id: "a7",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "INGREDIENT_CREATED",
    resource_type: "Ingredient",
    resource_label: "Quinoa",
    ip: "192.168.1.10",
    created_at: ago(43_200_000),
  },
  {
    id: "a8",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "USER_ROLE_CHANGED",
    resource_type: "User",
    resource_label: "sarah@example.com",
    ip: "192.168.1.10",
    created_at: ago(86_400_000),
  },
  {
    id: "a9",
    admin: { name: "Moderator", email: "mod@fitbite.com" },
    action: "MEAL_APPROVED",
    resource_type: "Meal",
    resource_label: "Avocado Toast",
    ip: "10.0.0.4",
    created_at: ago(108_000_000),
  },
  {
    id: "a10",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "EMAIL_SENT",
    resource_type: "Email",
    resource_label: "Welcome Campaign",
    ip: "192.168.1.10",
    created_at: ago(172_800_000),
  },
  {
    id: "a11",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "SETTINGS_UPDATED",
    resource_type: "Settings",
    resource_label: "General",
    ip: "192.168.1.10",
    created_at: ago(259_200_000),
  },
  {
    id: "a12",
    admin: { name: "Moderator", email: "mod@fitbite.com" },
    action: "INGREDIENT_DELETED",
    resource_type: "Ingredient",
    resource_label: "White Sugar",
    ip: "10.0.0.4",
    created_at: ago(345_600_000),
  },
  {
    id: "a13",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "USER_UNSUSPENDED",
    resource_type: "User",
    resource_label: "john@example.com",
    ip: "192.168.1.10",
    created_at: ago(432_000_000),
  },
  {
    id: "a14",
    admin: { name: "Admin", email: "admin@fitbite.com" },
    action: "MEAL_DELETED",
    resource_type: "Meal",
    resource_label: "Expired Recipe",
    ip: "192.168.1.10",
    created_at: ago(518_400_000),
  },
  {
    id: "a15",
    admin: { name: "Moderator", email: "mod@fitbite.com" },
    action: "INGREDIENT_UPDATED",
    resource_type: "Ingredient",
    resource_label: "Chicken Breast",
    ip: "10.0.0.4",
    created_at: ago(604_800_000),
  },
];

export async function listAuditLogs(
  params: ListAuditParams = {},
): Promise<{ entries: AuditEntry[]; meta: Meta }> {
  try {
    const q = new URLSearchParams();
    if (params.page) q.set("page", String(params.page));
    if (params.limit) q.set("limit", String(params.limit));
    if (params.action && params.action !== "all")
      q.set("action", params.action);
    if (params.search) q.set("search", params.search);
    return await apiFetch<{ entries: AuditEntry[]; meta: Meta }>(
      `/admin/audit-logs?${q}`,
    );
  } catch {
    let filtered = [...MOCK];
    if (params.action && params.action !== "all") {
      filtered = filtered.filter((e) => e.action === params.action);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.admin.email.toLowerCase().includes(q) ||
          e.resource_label.toLowerCase().includes(q) ||
          e.action.toLowerCase().includes(q),
      );
    }
    const page = params.page ?? 1;
    const limit = params.limit ?? 10;
    const start = (page - 1) * limit;
    return {
      entries: filtered.slice(start, start + limit),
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
}
