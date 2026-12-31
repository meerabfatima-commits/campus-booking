import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Log in" };

type Props = { searchParams: Promise<{ callbackUrl?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const { callbackUrl } = await searchParams;
  // Only same-site paths are allowed, so a crafted link cannot redirect elsewhere.
  const safe = typeof callbackUrl === "string" && /^\/(?![/\\])/.test(callbackUrl) ? callbackUrl : undefined;
  return (
    <section className="mx-auto max-w-sm">
      <h1 className="text-3xl font-semibold">Log in</h1>
      <LoginForm callbackUrl={safe} />
    </section>
  );
}
