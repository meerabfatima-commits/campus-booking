"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createLoan, fetchEquipment, fetchMyLoans } from "@/lib/loans-client";
import type { LoanInput } from "@/lib/loan-schema";
import type { Loan } from "@/types/booking";
import { BookingForm } from "./booking-form";
import { LoanList } from "./loan-list";

const loansKey = ["loans", "mine"];
const equipmentKey = ["equipment"];

export function Dashboard({ initialResourceId }: { initialResourceId: string }) {
  const queryClient = useQueryClient();
  const loans = useQuery({ queryKey: loansKey, queryFn: fetchMyLoans });
  const equipment = useQuery({ queryKey: equipmentKey, queryFn: fetchEquipment });

  const create = useMutation({
    mutationFn: createLoan,
    onMutate: async (input: LoanInput) => {
      // Stop a running refetch from overwriting the optimistic row.
      await queryClient.cancelQueries({ queryKey: loansKey });
      const previous = queryClient.getQueryData<Loan[]>(loansKey);
      const optimistic: Loan = {
        ...input,
        id: `optimistic-${Date.now()}`,
        resourceName: equipment.data?.find((r) => r.id === input.resourceId)?.name ?? "Equipment",
        status: "reserved",
        createdAt: new Date().toISOString(),
      };
      queryClient.setQueryData<Loan[]>(loansKey, [optimistic, ...(previous ?? [])]);
      return { previous };
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(loansKey, context?.previous);
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: loansKey }),
        queryClient.invalidateQueries({ queryKey: equipmentKey }),
      ]),
  });

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[20rem_1fr]">
      <section className="panel" aria-labelledby="reserve-heading">
        <h2 id="reserve-heading" className="mb-4 text-xl font-semibold">Reserve equipment</h2>
        {equipment.isPending && <p role="status">Loading equipment…</p>}
        {equipment.isError && <p role="alert" className="alert">{equipment.error.message}</p>}
        {equipment.data && (
          <BookingForm
            resources={equipment.data}
            initialResourceId={initialResourceId}
            onSubmit={create.mutateAsync}
            isPending={create.isPending}
            serverError={create.error?.message}
          />
        )}
      </section>

      <section aria-labelledby="loans-heading">
        <h2 id="loans-heading" className="mb-4 text-xl font-semibold">Current and past loans</h2>
        {loans.isPending && <p role="status">Loading your loans…</p>}
        {loans.isError && (
          <div role="alert" className="alert">
            <p>{loans.error.message}</p>
            <button onClick={() => loans.refetch()} className="mt-2 cursor-pointer underline">Try again</button>
          </div>
        )}
        {loans.data && <LoanList loans={loans.data} />}
      </section>
    </div>
  );
}
