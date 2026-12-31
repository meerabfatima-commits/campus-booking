import type { NextRequest } from "next/server";
import { forwardToApi } from "@/lib/proxy";

export const GET = (request: NextRequest) => forwardToApi(request, { path: `/resources${request.nextUrl.search}` });
