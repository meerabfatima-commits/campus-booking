"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="py-10" role="alert">
      <h1 className="text-3xl font-semibold">This page could not be loaded</h1>
      <p className="mt-3">The booking service may be starting up. Wait a few seconds and try again.</p>
      <button onClick={reset} className="btn mt-6">Try again</button>
    </section>
  );
}
