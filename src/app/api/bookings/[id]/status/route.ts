import type { NextRequest } from "next/server";
import { forwardToApi } from "@/lib/proxy";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return forwardToApi(request, {
    path: `/bookings/${encodeURIComponent(id)}/status`,
    role: "staff",
    method: "PATCH",
  });
}
