import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { AlertTriangle, FileCheck, FileWarning, Search } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { formatPrice, formatDate } from "@/lib/utils";
import { StatusBadge } from "./AdminDashboard";

const STATUSES = ["all", "pending", "awaiting_review", "paid", "fulfilled", "cancelled"] as const;

export default function AdminOrders() {
  const [filter, setFilter] = useState<(typeof STATUSES)[number]>("all");
  const [query, setQuery] = useState("");
  const orders = useQuery(api.orders.list, filter === "all" ? {} : { status: filter as any });
  const products = useQuery(api.products.list, {});

  // Build a slim productId -> name map so we can render the medication column
  // without an extra round-trip per row.
  const productMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of products ?? []) m.set(p._id as unknown as string, p.name);
    return m;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders ?? [];
    return (orders ?? []).filter((o: any) =>
      [o.orderNumber, o.fullName, o.phone, o.email, o.address, o.city]
        .filter(Boolean)
        .some((s: string) => String(s).toLowerCase().includes(q)),
    );
  }, [orders, query]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders?.length ?? 0 };
    for (const o of orders ?? []) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  return (
    <div>
      <div>
        <span className="chip">Fulfillment</span>
        <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold">Orders</h1>
        <p className="mt-1 text-sm text-ink-500">
          Click any row to open full customer information, prescription, and order workflow.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={"rounded-full px-4 py-1.5 text-sm capitalize transition inline-flex items-center gap-1.5 " +
                (filter === s ? "bg-ink-900 text-white" : "bg-white border border-ink-200 text-ink-700 hover:border-ink-900")}
            >
              <span>{s.replace(/_/g, " ")}</span>
              <span className={"text-[10px] rounded-full px-1.5 py-0.5 " + (filter === s ? "bg-white/20" : "bg-ink-100")}>
                {counts[s] ?? 0}
              </span>
            </button>
          ))}
        </div>
        <div className="ml-auto relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, name, phone, email…"
            className="input pl-9 w-72"
          />
        </div>
      </div>

      <div className="mt-6 card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-ink-500">
              <tr>
                <th className="text-left px-5 py-3 font-medium">Order</th>
                <th className="text-left px-5 py-3 font-medium">Customer</th>
                <th className="text-left px-5 py-3 font-medium">Contact</th>
                <th className="text-left px-5 py-3 font-medium">Medication</th>
                <th className="text-left px-5 py-3 font-medium">Rx</th>
                <th className="text-left px-5 py-3 font-medium">Total</th>
                <th className="text-left px-5 py-3 font-medium">Placed</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o: any) => {
                const flagged = o.medical?.flagged === true;
                return (
                  <tr key={o._id} className="border-t border-ink-100 hover:bg-ink-50/50">
                    <td className="px-5 py-3 font-mono align-top">
                      <Link to={`/admin/orders/${o._id}`} className="text-ink-900 hover:underline">
                        {o.orderNumber}
                      </Link>
                      {flagged && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-brand-coral">
                          <AlertTriangle size={10} /> Flagged
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 align-top">
                      <div className="font-medium text-ink-900">{o.fullName}</div>
                      <div className="text-[11px] text-ink-500">DOB {o.dob}</div>
                    </td>
                    <td className="px-5 py-3 align-top">
                      <a href={`tel:${o.phone}`} className="text-ink-900 hover:underline">{o.phone}</a>
                      {o.email && (
                        <div>
                          <a href={`mailto:${o.email}`} className="text-[11px] text-ink-500 hover:underline">{o.email}</a>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 align-top">
                      <div className="text-ink-900">{productMap.get(o.productId) ?? "—"}</div>
                      <div className="text-[11px] text-ink-500 capitalize">
                        {o.purchaseType === "subscription" ? "Subscription" : "One-time"}
                      </div>
                    </td>
                    <td className="px-5 py-3 align-top">
                      {o.hasPrescription ? (
                        <span className="inline-flex items-center gap-1 text-brand-redDeep text-xs">
                          <FileCheck size={12} /> Yes
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-brand-coral text-xs">
                          <FileWarning size={12} /> No
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 font-medium align-top">{formatPrice(o.totalAmount)}</td>
                    <td className="px-5 py-3 text-ink-500 align-top">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-3 align-top"><StatusBadge status={o.status} /></td>
                  </tr>
                );
              })}
              {orders && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-ink-500">
                    {query ? `No orders match "${query}".` : "No orders."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
