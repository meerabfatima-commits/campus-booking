import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";

export const metadata: Metadata = { title: "My loans" };

type Props = { searchParams: Promise<{ resourceId?: string | string[] }> };

export default async function DashboardPage({ searchParams }: Props) {
  const { resourceId } = await searchParams;
  return (
    <>
      <h1 className="text-3xl font-semibold">My loans</h1>
      <Dashboard initialResourceId={typeof resourceId === "string" ? resourceId : ""} />
    </>
  );
}
