import "server-only";
import { getAdminSessionToken } from "@/lib/admin-auth";

const apiBaseUrl = (process.env.PYNX_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

export async function adminApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAdminSessionToken();
  if (!token) throw new Error("Your admin session has expired. Sign in again.");

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `PYNX API returned ${response.status}.`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
