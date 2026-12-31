import type { Loan } from "@/types/booking";

export function LoanList({ loans }: { loans: Loan[] }) {
  if (loans.length === 0) return <p>You have no loans yet. Reserve something to see it here.</p>;
  return (
    <ul aria-label="Your loans" className="space-y-3">
      {loans.map((loan) => {
        const saving = loan.id.startsWith("optimistic-");
        return (
          <li key={loan.id} className={`panel flex flex-wrap justify-between gap-2 ${saving ? "opacity-60" : ""}`}>
            <div>
              <p className="font-semibold">{loan.resourceName}</p>
              <p className="text-stone-700">Quantity {loan.quantity}, due back {loan.dueDate}</p>
            </div>
            <div className="text-right">
              <p className="capitalize">{saving ? "Saving…" : loan.status}</p>
              {!saving && <p className="text-sm text-stone-600">Loan ID: {loan.id}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
