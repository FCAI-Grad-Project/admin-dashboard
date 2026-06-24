import { apiFetch } from "./client";
import type { Meta } from "./client";

export type BroadcastTarget = "ALL" | "ACTIVE" | "SUSPENDED" | "SPECIFIC";

export interface BroadcastNotificationPayload {
  title: string;
  body: string;
  target: BroadcastTarget;
  user_ids?: string[];
}

export interface BroadcastEmailPayload {
  subject: string;
  body: string;
  target: BroadcastTarget;
  user_ids?: string[];
}

export async function broadcastNotification(
  payload: BroadcastNotificationPayload,
): Promise<{ sent: number }> {
  return apiFetch<{ sent: number }>("/admin/actions/broadcast-notification", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function broadcastEmail(
  payload: BroadcastEmailPayload,
): Promise<{ sent: number }> {
  return apiFetch<{ sent: number }>("/admin/actions/broadcast-email", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type EmailStatus = "SENT" | "FAILED" | "PENDING";

export interface SentEmail {
  id: string;
  subject: string;
  target: string;
  recipient_count: number;
  status: EmailStatus;
  sent_at: string;
}

export async function listEmailHistory(
  params: { page?: number; limit?: number } = {},
): Promise<{ emails: SentEmail[]; meta: Meta }> {
  const q = new URLSearchParams();
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  return apiFetch<{ emails: SentEmail[]; meta: Meta }>(`/admin/emails?${q}`);
}
