import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { Role } from "@/types/booking";
import { apiUrl } from "./api";
import { CORRELATION_HEADER } from "./correlation";
import { requestLogger } from "./logger";

const fail = (status: number, message: string) => NextResponse.json({ error: { message } }, { status });

/** Checks the role on the server, then forwards the call to the API with the user's token. */
export async function forwardToApi(
  request: NextRequest,
  options: { path: string; role?: Role; method?: "GET" | "POST" | "PATCH" },
) {
  const { log, correlationId } = requestLogger(request);
  log.info("request received");

  const headers: Record<string, string> = { [CORRELATION_HEADER]: correlationId };
  if (options.role) {
    const token = await getToken({ req: request });
    if (!token) {
      log.warn({ status: 401 }, "request rejected: not logged in");
      return fail(401, "Please log in first.");
    }
    if (token.role !== options.role) {
      log.warn({ status: 403, role: token.role }, "request rejected: wrong role");
      return fail(403, `Only ${options.role} users can do this.`);
    }
    headers.authorization = `Bearer ${token.accessToken}`;
  }

  const method = options.method ?? "GET";
  let body: string | undefined;
  if (method !== "GET") {
    headers["content-type"] = "application/json";
    body = await request.text();
  }

  try {
    const res = await fetch(apiUrl(options.path), {
      method,
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const payload = await res.json();
    log.info({ status: res.status }, "request completed");
    return NextResponse.json(payload, { status: res.status });
  } catch (error) {
    log.error({ err: error, status: 502 }, "booking API call failed");
    return fail(502, "The booking service is not responding. Please try again.");
  }
}
