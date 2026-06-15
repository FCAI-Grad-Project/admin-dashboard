export interface Meta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// ─── Token storage ──────────────────────────────────────────────────────────

const ACCESS_KEY = "fb_token";
const REFRESH_KEY = "fb_refresh";

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens(
  accessToken: string,
  refreshToken?: string | null,
): void {
  localStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

// ─── Refresh flow ─────────────────────────────────────────────────────────────

const API_BASE = import.meta.env.VITE_API_BASE_URL as string;

interface TokenPair {
  access_token: string;
  refresh_token: string;
}

// Single-flight: concurrent 401s share one refresh request instead of each
// firing their own (which would invalidate each other's rotated refresh token).
let refreshInFlight: Promise<string | null> | null = null;

function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;

  const refreshToken = getRefreshToken();
  if (!refreshToken) return Promise.resolve(null);

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      const body = (await res.json()) as { success: boolean; data?: TokenPair };
      if (!res.ok || !body.success || !body.data) return null;
      setTokens(body.data.access_token, body.data.refresh_token);
      return body.data.access_token;
    } catch {
      return null;
    }
  })();

  // Reset the gate once the in-flight refresh settles, so future 401s can retry.
  refreshInFlight.finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

function forceLogout(): never {
  clearTokens();
  window.location.reload();
  throw new ApiError(401, "Unauthorized");
}

// ─── Fetch ─────────────────────────────────────────────────────────────────────

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  _retried = false,
): Promise<T> {
  const token = getAccessToken();
  const res = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (res.status === 401) {
    // Try to silently refresh the access token once, then replay the request.
    if (!_retried) {
      const newToken = await refreshAccessToken();
      if (newToken) return apiFetch<T>(path, init, true);
    }
    forceLogout();
  }

  const body = (await res.json()) as {
    success: boolean;
    message: string;
    data: T;
  };
  if (!body.success) throw new ApiError(res.status, body.message);
  return body.data;
}
