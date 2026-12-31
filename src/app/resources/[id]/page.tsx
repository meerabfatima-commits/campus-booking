import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Availability } from "@/components/resource-card";
import { getResource } from "@/lib/api";

// ISR: each page is generated on its first visit, then refreshed at most every 60 seconds.
export const revalidate = 60;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resource = await getResource((await params).id);
  return { title: resource?.name ?? "Equipment not found" };
}

export default async function ResourcePage({ params }: Props) {
  const resource = await getResource((await params).id);
  if (!resource) notFound();

  return (
    <article className="max-w-2xl">
      <Link href="/resources" className="text-teal-900 underline">All equipment</Link>
      <h1 className="mt-4 text-3xl font-semibold">{resource.name}</h1>
      <p className="mt-1 text-stone-600">{resource.category} · {resource.location}</p>
      <p className="mt-6 text-lg">{resource.description}</p>
      <div className="my-6">
        <Availability resource={resource} />
        <p className="text-sm text-stone-600">Updated about once a minute. Stock is checked again when you reserve.</p>
      </div>
      <Link href={`/dashboard?resourceId=${resource.id}`} className="btn">Reserve this</Link>
    </article>
  );
}
