"use client";

import { useState } from "react";
import { loanSchema, type LoanInput } from "@/lib/loan-schema";
import type { Resource } from "@/types/booking";

type Props = {
  resources: Resource[];
  initialResourceId?: string;
  onSubmit: (input: LoanInput) => Promise<unknown>;
  isPending?: boolean;
  serverError?: string;
};
type FieldErrors = Partial<Record<keyof LoanInput, string[]>>;

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  return messages ? <p id={id} className="mt-1 text-sm text-red-800">{messages[0]}</p> : null;
}

export function BookingForm({ resources, initialResourceId = "", onSubmit, isPending, serverError }: Props) {
  const [errors, setErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = loanSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors);
      return;
    }
    setErrors({});
    try {
      await onSubmit(result.data);
      form.reset();
    } catch {
      // The parent passes the message back as serverError. The input is kept so it can be corrected.
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="resourceId" className="font-medium">Equipment</label>
        <select
          id="resourceId"
          name="resourceId"
          defaultValue={initialResourceId}
          aria-describedby="resourceId-error"
          className="field"
        >
          <option value="">Choose equipment</option>
          {resources.map((r) => (
            <option key={r.id} value={r.id}>{r.name} ({r.availableUnits} available)</option>
          ))}
        </select>
        <FieldError id="resourceId-error" messages={errors.resourceId} />
      </div>
      <div>
        <label htmlFor="quantity" className="font-medium">Quantity</label>
        <input
          id="quantity"
          name="quantity"
          type="number"
          min={1}
          defaultValue={1}
          aria-describedby="quantity-error"
          className="field"
        />
        <FieldError id="quantity-error" messages={errors.quantity} />
      </div>
      <div>
        <label htmlFor="dueDate" className="font-medium">Return date</label>
        <input id="dueDate" name="dueDate" type="date" aria-describedby="dueDate-error" className="field" />
        <FieldError id="dueDate-error" messages={errors.dueDate} />
      </div>
      {serverError && <p role="alert" className="alert">{serverError}</p>}
      <button disabled={isPending} className="btn">{isPending ? "Reserving…" : "Reserve"}</button>
    </form>
  );
}
