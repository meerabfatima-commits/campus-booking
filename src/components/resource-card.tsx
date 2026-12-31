import Link from "next/link";
import type { Resource } from "@/types/booking";

export function Availability({ resource }: { resource: Resource }) {
  const { availableUnits, totalUnits } = resource;
  return (
    <p className={availableUnits > 0 ? "font-medium text-teal-800" : "font-medium text-red-800"}>
      {availableUnits > 0 ? `${availableUnits} of ${totalUnits} available` : "None available"}
    </p>
  );
}

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className="panel flex flex-col gap-2">
      <p className="text-sm text-stone-600">{resource.category}</p>
      <h2 className="text-lg font-semibold">
        <Link href={`/resources/${resource.id}`} className="hover:underline">{resource.name}</Link>
      </h2>
      <p className="flex-1 text-stone-700">{resource.description}</p>
      <Availability resource={resource} />
    </article>
  );
}
