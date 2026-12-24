import type { OrderStatus, QuoteStatus } from "@/lib/server/schema";

export const STATUS_CLS: Record<OrderStatus, string> = {
  pending_payment: "bg-slate-100 text-slate-600",
  paid: "bg-amber-50 text-amber-800",
  file_check: "bg-amber-50 text-amber-800",
  printing: "bg-sky-50 text-sky-700",
  dispatched: "bg-indigo-50 text-indigo-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
  refunded: "bg-red-50 text-red-700",
};

export const QUOTE_CLS: Record<QuoteStatus, string> = {
  draft: "bg-slate-100 text-slate-600",
  sent: "bg-sky-50 text-sky-700",
  accepted: "bg-amber-50 text-amber-800",
  paid: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};
