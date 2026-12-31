"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { updateLoanStatus } from "@/lib/loans-client";

export function StatusForm() {
  const router = useRouter();
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => updateLoanStatus(id, status),
    onSuccess: () => router.refresh(),
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    update.mutate({ id: String(form.get("id")).trim(), status: String(form.get("status")) });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block font-medium">
        Loan ID
        <input name="id" required className="field font-normal" />
      </label>
      <label className="block font-medium">
        New status
        <select name="status" className="field font-normal">
          <option value="issued">Issued</option>
          <option value="returned">Returned</option>
        </select>
      </label>
      {update.isError && <p role="alert" className="alert">{update.error.message}</p>}
      {update.isSuccess && <p role="status">{update.data.resourceName} is now {update.data.status}.</p>}
      <button disabled={update.isPending} className="btn">Update status</button>
    </form>
  );
}
