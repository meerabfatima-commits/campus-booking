import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-10">
      <p className="font-medium text-stone-600">404</p>
      <h1 className="mt-1 text-3xl font-semibold">Page not found</h1>
      <Link href="/" className="btn mt-6">Go to the home page</Link>
    </section>
  );
}
