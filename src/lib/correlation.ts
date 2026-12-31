export const CORRELATION_HEADER = "x-correlation-id";

/** Keeps a sensible incoming ID and replaces a missing or unsafe one. */
export function resolveCorrelationId(incoming: string | null) {
  return incoming && /^[\w.-]{1,100}$/.test(incoming) ? incoming : crypto.randomUUID();
}
