import "server-only";
import type { Resource, ResourcePage } from "@/types/booking";

export function apiUrl(path: string) {
  const base = process.env.API_BASE_URL;
  if (!base) throw new Error("API_BASE_URL is not set");
  return `${base.replace(/\/$/, "")}/api/v1${path}`;
}

/** Fresh on every call: used by the server-rendered pages. */
export async function getResources(params: { page?: number; limit?: number; q?: string }): Promise<ResourcePage> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 6),
    q: params.q ?? "",
  });
  const res = await fetch(apiUrl(`/resources?${query}`), { cache: "no-store" });
  if (!res.ok) throw new Error(`Could not load equipment (${res.status})`);
  return res.json();
}

/** Cached for 60 seconds: used by the ISR detail page. */
export async function getResource(id: string): Promise<Resource | null> {
  const res = await fetch(apiUrl(`/resources/${encodeURIComponent(id)}`), { next: { revalidate: 60 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Could not load this equipment (${res.status})`);
  const body = await res.json();
  return body.data ?? body;
}
