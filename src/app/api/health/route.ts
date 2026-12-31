import { NextResponse } from "next/server";
import { apiUrl } from "@/lib/api";
import { CORRELATION_HEADER } from "@/lib/correlation";
import { requestLogger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { log, correlationId } = requestLogger(request);
  log.info("health check started");

  let api: "up" | "down" = "down";
  try {
    const res = await fetch(apiUrl("/resources?limit=1"), {
      headers: { [CORRELATION_HEADER]: correlationId },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) api = "up";
    else log.warn({ apiStatus: res.status }, "booking API returned an error");
  } catch (error) {
    log.error({ err: error }, "booking API is unreachable");
  }

  const healthy = api === "up";
  const status = healthy ? 200 : 503;
  log.info({ status, dependencies: { api } }, "health check completed");
  return NextResponse.json(
    {
      status: healthy ? "healthy" : "unhealthy",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api },
    },
    { status },
  );
}
