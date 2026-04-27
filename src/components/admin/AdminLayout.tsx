import { NavLink, Outlet, Link } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, Settings, LogOut, ExternalLink, FileText } from "lucide-react";
import { useAdmin } from "@/stores/admin";
import { LillyMark } from "@/components/brand/LillyMark";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/pages", label: "Pages", icon: FileText },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout() {
  const logout = useAdmin((s) => s.logout);
  return (
    <div className="min-h-screen bg-ink-50 flex">
      <aside className="w-64 shrink-0 bg-ink-900 text-white hidden md:flex flex-col">
        <div className="p-5 flex items-center gap-3">
          <LillyMark className="h-6 w-auto text-brand-red" />
          <span className="font-display font-bold">Admin</span>
        </div>
        <nav className="mt-4 px-3 flex-1">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm mb-1 transition",
                  isActive ? "bg-brand-red text-ink-900 font-medium" : "text-ink-200 hover:bg-ink-800",
                )
              }
            >
              <n.icon size={18} /> {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-ink-800 space-y-2">
          <Link to="/" target="_blank" className="flex items-center gap-2 text-sm text-ink-300 hover:text-white px-3 py-2">
            <ExternalLink size={14} /> View site
          </Link>
          <button onClick={logout} className="w-full flex items-center gap-2 text-sm text-ink-300 hover:text-white px-3 py-2">
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-5 md:p-10 scroll-thin">
        <Outlet />
      </main>
    </div>
  );
}
