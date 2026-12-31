import type { Metadata } from "next";
import Link from "next/link";
import { ResourceCard } from "@/components/resource-card";
import { getResources } from "@/lib/api";

export const metadata: Metadata = { title: "Equipment" };

// SSR: search, page number and stock are different on each request.
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> };
const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);

export default async function ResourcesPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = first(params.q)?.trim() ?? "";
  const requested = Number(first(params.page));
  const page = Number.isInteger(requested) && requested > 0 ? requested : 1;
  const { data, meta } = await getResources({ q, page, limit: 6 });

  const pageLink = (target: number) => `/resources?${new URLSearchParams({ ...(q && { q }), page: String(target) })}`;

  return (
    <>
      <h1 className="text-3xl font-semibold">Equipment</h1>
      <form className="mt-6 flex max-w-lg items-end gap-3" role="search">
        <label className="flex-1 font-medium">
          Search by name or category
          <input type="search" name="q" defaultValue={q} key={q} className="field font-normal" />
        </label>
        <button className="btn">Search</button>
      </form>

      {data.length === 0 ? (
        <p className="mt-8">
          Nothing to show here. <Link href="/resources" className="underline">See all equipment</Link>
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((resource) => <ResourceCard key={resource.id} resource={resource} />)}
        </div>
      )}

      <nav aria-label="Pages" className="mt-8 flex items-center gap-4">
        {page > 1 && <Link href={pageLink(page - 1)} className="underline">Previous</Link>}
        <span>Page {meta.page} of {meta.totalPages}</span>
        {page < meta.totalPages && <Link href={pageLink(page + 1)} className="underline">Next</Link>}
      </nav>
    </>
  );
}
