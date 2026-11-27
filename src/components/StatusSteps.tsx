const STEPS = [
  ["file_check", "File check"],
  ["printing", "Printing"],
  ["dispatched", "Dispatched"],
  ["delivered", "Delivered"],
] as const;

export function StatusSteps({ status }: { status: string }) {
  if (status === "cancelled" || status === "refunded")
    return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">This order was {status}.</p>;
  if (status === "pending_payment")
    return <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">Awaiting payment</p>;
  const idx = Math.max(0, STEPS.findIndex(([k]) => k === (status === "paid" ? "file_check" : status)));
  return (
    <ol className="grid grid-cols-4 gap-2">
      {STEPS.map(([k, label], i) => {
        const done = i < idx || status === "delivered";
        const current = i === idx && status !== "delivered";
        return (
          <li key={k} className="text-center">
            <div className={`h-1.5 rounded-full ${done ? "bg-electric" : current ? "bg-gradient-to-r from-electric to-line" : "bg-line"}`} />
            <div className={`mt-2 text-xs font-semibold ${done || current ? "text-navy" : "text-silver"}`}>
              {done ? "✓ " : ""}
              {label}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
