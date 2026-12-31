"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export function NavBar() {
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();
  const role = session?.user.role;

  function logOut() {
    queryClient.clear();
    signOut({ callbackUrl: "/" });
  }

  return (
    <header className="border-b border-stone-200 bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
        <Link href="/" className="mr-auto font-semibold text-teal-900">
          Campus Lab Equipment
        </Link>
        <Link href="/resources" className="hover:underline">Equipment</Link>
        {role !== "staff" && <Link href="/dashboard" className="hover:underline">My loans</Link>}
        {role === "staff" && <Link href="/staff" className="hover:underline">Staff</Link>}
        {status === "authenticated" ? (
          <button onClick={logOut} className="cursor-pointer hover:underline">
            Log out ({session.user.name})
          </button>
        ) : (
          <Link href="/login" className="hover:underline">Log in</Link>
        )}
      </nav>
    </header>
  );
}
