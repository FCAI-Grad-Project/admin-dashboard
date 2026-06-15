import { apiFetch } from "./client";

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
