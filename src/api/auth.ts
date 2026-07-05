import { apiFetch } from "./client";

interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export async function login(email: string, password: string): Promise<string> {
  const data = await apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (data.user.role !== "ADMIN") {
    throw new Error("Unauthorized: this account does not have admin access.");
  }
  return data.access_token;
}
