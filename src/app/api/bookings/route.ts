import type { NextRequest } from "next/server";
import { forwardToApi } from "@/lib/proxy";

export const GET = (request: NextRequest) => forwardToApi(request, { path: "/bookings/mine", role: "student" });

export const POST = (request: NextRequest) =>
  forwardToApi(request, { path: "/bookings", role: "student", method: "POST" });
