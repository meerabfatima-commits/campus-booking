import pino from "pino";
import { CORRELATION_HEADER } from "./correlation";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "campus-booking-web" },
  timestamp: pino.stdTimeFunctions.isoTime,
});

/** A logger whose every line carries the correlation ID set by the middleware. */
export function requestLogger(request: Request) {
  const correlationId = request.headers.get(CORRELATION_HEADER) ?? crypto.randomUUID();
  const log = logger.child({
    correlationId,
    method: request.method,
    path: new URL(request.url).pathname,
  });
  return { log, correlationId };
}
