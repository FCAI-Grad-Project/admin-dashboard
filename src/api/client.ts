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

function getToken(): string | null {
  return localStorage.getItem('fb_token');
}

const API_BASE = import.meta.env.VITE_API_BASE_URL as string;

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (res.status === 401) {
    localStorage.removeItem('fb_token');
    window.location.reload();
    throw new ApiError(401, 'Unauthorized');
  }
  const body = await res.json() as { success: boolean; message: string; data: T };
  if (!body.success) throw new ApiError(res.status, body.message);
  return body.data;
}
