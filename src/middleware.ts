import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { CORRELATION_HEADER, resolveCorrelationId } from "@/lib/correlation";

const isUnder = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

async function guard(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const staffOnly = isUnder(pathname, "/staff");
  if (!staffOnly && !isUnder(pathname, "/dashboard")) return null;

  const token = await getToken({ req: request });
  if (!token) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(login);
  }
  if (staffOnly && token.role !== "staff") return NextResponse.redirect(new URL("/forbidden", request.url));
  return null;
}

export async function middleware(request: NextRequest) {
  const correlationId = resolveCorrelationId(request.headers.get(CORRELATION_HEADER));
  const headers = new Headers(request.headers);
  headers.set(CORRELATION_HEADER, correlationId);

  const response = (await guard(request)) ?? NextResponse.next({ request: { headers } });
  response.headers.set(CORRELATION_HEADER, correlationId);
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
