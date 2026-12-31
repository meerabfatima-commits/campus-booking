import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { StatusForm } from "@/components/status-form";
import { getResources } from "@/lib/api";
import { authOptions } from "@/lib/auth";

export const metadata: Metadata = { title: "Staff" };

export default async function StaffPage() {
  // Checked again here: the middleware alone must not be what protects staff data.
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/staff");
  if (session.user.role !== "staff") redirect("/forbidden");

  const { data } = await getResources({ limit: 100 });

  return (
    <>
      <h1 className="text-3xl font-semibold">Staff</h1>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[20rem_1fr]">
        <section className="panel">
          <h2 className="mb-4 text-xl font-semibold">Update a loan</h2>
          <StatusForm />
        </section>
        <section className="overflow-x-auto">
          <h2 className="mb-4 text-xl font-semibold">Stock</h2>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-stone-400">
                <th className="py-2 pr-4">Equipment</th>
                <th className="py-2 pr-4 text-right">Out</th>
                <th className="py-2 pr-4 text-right">Available</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id} className="border-b border-stone-200">
                  <td className="py-2 pr-4">{r.name}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{r.totalUnits - r.availableUnits}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{r.availableUnits}</td>
                  <td className="py-2 text-right tabular-nums">{r.totalUnits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
