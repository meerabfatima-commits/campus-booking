import type { Loan, ResourcePage } from "@/types/booking";
import type { LoanInput } from "./loan-schema";

/** fetch does not throw on 4xx or 5xx, so turn those into errors carrying the API's own message. */
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(body?.error?.message ?? body?.message ?? "Something went wrong. Please try again.");
  }
  return body;
}

const send = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

export const fetchMyLoans = async () => (await request<{ data: Loan[] }>("/api/bookings")).data;
export const fetchEquipment = async () => (await request<ResourcePage>("/api/resources?limit=100")).data;
export const createLoan = async (input: LoanInput) =>
  (await request<{ data: Loan }>("/api/bookings", send("POST", input))).data;
export const updateLoanStatus = async (id: string, status: string) =>
  (await request<{ data: Loan }>(`/api/bookings/${encodeURIComponent(id)}/status`, send("PATCH", { status }))).data;
