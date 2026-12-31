import Link from "next/link";

export default function EquipmentNotFound() {
  return (
    <section className="py-10">
      <p className="font-medium text-stone-600">404</p>
      <h1 className="mt-1 text-3xl font-semibold">We don&apos;t have that equipment</h1>
      <p className="mt-3">The link may be wrong, or the item may have been removed.</p>
      <Link href="/resources" className="btn mt-6">See all equipment</Link>
    </section>
  );
}
