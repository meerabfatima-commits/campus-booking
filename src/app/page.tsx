import Link from "next/link";

// SSG: no request data and no API call, so this page is built once.
export const dynamic = "force-static";

export default function HomePage() {
  return (
    <section className="max-w-2xl py-10">
      <h1 className="text-4xl font-semibold tracking-tight">Borrow lab equipment for your next project</h1>
      <p className="mt-4 text-lg text-stone-700">
        See which oscilloscopes, boards and cameras are free, reserve what you need, and keep track of when it is due
        back.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <Link href="/resources" className="btn">Browse equipment</Link>
        <Link href="/dashboard" className="font-medium text-teal-900 underline">View my loans</Link>
      </div>
    </section>
  );
}
