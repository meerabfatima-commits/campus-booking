import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <section className="py-10">
      <h1 className="text-3xl font-semibold">Staff only</h1>
      <p className="mt-3">Your account does not have access to this page.</p>
      <Link href="/" className="btn mt-6">Go to the home page</Link>
    </section>
  );
}
