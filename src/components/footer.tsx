import { student } from "@/config/student";

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <p className="mx-auto max-w-5xl px-4 py-4 text-sm text-stone-600">
        {student.name} · {student.regNo}
      </p>
    </footer>
  );
}
