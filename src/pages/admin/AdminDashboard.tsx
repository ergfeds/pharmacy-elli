import { useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { Package, ShoppingBag, DollarSign, Plus, Clock } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { formatPrice, formatDate } from "@/lib/utils";

export default function AdminDashboard() {
  const stats = useQuery(api.orders.stats);
  const products = useQuery(api.products.list, {});
  const recentOrders = useQuery(api.orders.list, {});

  return (
    <div>
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <span className="chip-red">Admin</span>
          <h1 className="mt-2 font-display text-4xl md:text-5xl font-bold text-ink-900">Dashboard</h1>
        </div>
        <Link to="/admin/products/new" className="btn-primary">
          <Plus size={16} /> New medication
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Package} label="Products" value={products?.length ?? "—"} />
        <Stat icon={ShoppingBag} label="Total orders" value={stats?.total ?? "—"} />
        <Stat icon={Clock} label="Pending / review" value={(stats?.byStatus.pending ?? 0) + (stats?.byStatus.awaiting_review ?? 0)} accent />
        <Stat icon={DollarSign} label="Revenue" value={stats ? formatPrice(stats.revenueCents) : "—"} />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3>Recent orders</h3>
            <Link to="/admin/orders" className="text-sm text-ink-500 hover:text-ink-900">View all →</Link>
          </div>
          <div className="space-y-2">
            {(recentOrders ?? []).slice(0, 5).map((o: any) => (
              <Link
                key={o._id}
                to={`/admin/orders/${o._id}`}
                className="flex items-center justify-between rounded-xl p-3 hover:bg-ink-50 transition"
              >
                <div>
                  <div className="font-mono text-sm text-ink-900">{o.orderNumber}</div>
                  <div className="text-xs text-ink-500">{o.fullName} · {formatDate(o.createdAt)}</div>
                </div>
                <StatusBadge status={o.status} />
              </Link>
            ))}
            {recentOrders && recentOrders.length === 0 && (
              <p className="text-sm text-ink-500 py-6 text-center">No orders yet.</p>
            )}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3>Products</h3>
            <Link to="/admin/products" className="text-sm text-ink-500 hover:text-ink-900">Manage →</Link>
          </div>
          <div className="space-y-2">
            {(products ?? []).map((p: any) => (
              <Link key={p._id} to={`/admin/products/${p._id}`} className="flex items-center justify-between rounded-xl p-3 hover:bg-ink-50 transition">
                <div>
                  <div className="font-medium text-ink-900">{p.name}</div>
                  <div className="text-xs text-ink-500">/{p.slug} · {p.type}</div>
                </div>
                <span className={"chip " + (p.isActive ? "bg-brand-red/15 text-brand-redDeep" : "")}>
                  {p.isActive ? "Active" : "Draft"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: I, label, value, accent }: { icon: any; label: string; value: any; accent?: boolean }) {
  return (
    <div className={"card p-5 " + (accent ? "bg-brand-navyDeep text-white border-brand-navyDeep" : "")}>
      <div className={"inline-grid place-items-center h-10 w-10 rounded-xl " + (accent ? "bg-brand-red/20 text-brand-red" : "bg-ink-50 text-ink-600")}>
        <I size={18} />
      </div>
      <div className={"mt-4 text-xs uppercase tracking-wider " + (accent ? "text-white/60" : "text-ink-500")}>{label}</div>
      <div className="mt-1 font-display text-3xl font-bold">{value}</div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    awaiting_review: "bg-rose-100 text-rose-800",
    paid: "bg-rose-100 text-rose-800",
    fulfilled: "bg-brand-red/20 text-brand-redDeep",
    cancelled: "bg-ink-100 text-ink-600",
  };
  return (
    <span className={"rounded-full px-2.5 py-0.5 text-xs font-medium capitalize " + (map[status] ?? "bg-ink-100 text-ink-600")}>
      {status.replace(/_/g, " ")}
    </span>
  );
}
