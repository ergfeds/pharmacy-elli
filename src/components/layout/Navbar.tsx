import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Globe, UserRound, LogOut, Package } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { LillyMark, BrandWordmark } from "@/components/brand/LillyMark";
import { cn } from "@/lib/utils";
import { useUser } from "@/stores/user";
import { useNavDrawer } from "@/stores/navDrawer";

type NavbarProps = {
  accent?: string;
  productName?: string;
  productGeneric?: string;
  transparent?: boolean;
};

export default function Navbar({
  accent = "#FCA5A5",
  productName,
  productGeneric,
  transparent = false,
}: NavbarProps) {
  const open = useNavDrawer((s) => s.open);
  const setOpen = useNavDrawer((s) => s.setOpen);
  const [userMenu, setUserMenu] = useState(false);
  const navigate = useNavigate();
  const { user, signOut } = useUser();

  // Live product menu — same source the homepage shop section reads from.
  const products = useQuery(api.products.list, { activeOnly: true });

  const firstName = user?.fullName?.split(" ")[0] ?? "";

  function doSignOut() {
    signOut();
    setUserMenu(false);
    navigate("/", { replace: true });
  }

  return (
    <header className={cn("absolute top-0 inset-x-0 z-40", transparent ? "" : "relative")}>
      <div className="container-x pt-4 md:pt-6 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="group inline-flex items-center gap-3 rounded-full bg-ink-900/95 backdrop-blur px-4 py-2.5 pr-5 shadow-lift text-white
                     transition-all duration-300 ease-out-expo hover:bg-ink-800 hover:-translate-y-0.5"
        >
          <LillyMark className="h-5 w-auto text-brand-red" />
          <span className="h-5 w-px bg-white/20" />
          {productName ? (
            <BrandWordmark name={productName} generic={productGeneric} accent={accent} />
          ) : (
            <span className="font-display font-bold tracking-tight">
              Pharmacy <span style={{ color: accent }}>Eli Lilly</span>
            </span>
          )}
          <button
            aria-label="Open menu"
            onClick={(e) => { e.preventDefault(); setOpen(true); }}
            className="ml-1 grid place-items-center h-8 w-8 rounded-full hover:bg-white/10 transition"
          >
            <Menu size={18} />
          </button>
        </Link>

        <div className="hidden md:flex items-center gap-2">
          <button className="inline-flex items-center gap-2 rounded-full bg-ink-900/95 text-white px-4 py-2.5 hover:bg-ink-800 transition shadow-lift">
            <Globe size={16} /> <span className="text-sm">EN</span>
          </button>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenu((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full bg-ink-900/95 text-white px-4 py-2.5 hover:bg-ink-800 transition shadow-lift"
              >
                <UserRound size={16} /> <span className="text-sm">{firstName || "Account"}</span>
              </button>
              <AnimatePresence>
                {userMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2 w-56 card p-2 shadow-lift z-50"
                    onMouseLeave={() => setUserMenu(false)}
                  >
                    <Link
                      to="/account"
                      onClick={() => setUserMenu(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-900 hover:bg-ink-50"
                    >
                      <UserRound size={14} /> My account
                    </Link>
                    <Link
                      to="/account"
                      onClick={() => setUserMenu(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-900 hover:bg-ink-50"
                    >
                      <Package size={14} /> Orders
                    </Link>
                    <button
                      onClick={doSignOut}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-900 hover:bg-ink-50"
                    >
                      <LogOut size={14} /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/signin"
              className="inline-flex items-center gap-2 rounded-full bg-ink-900/95 text-white px-4 py-2.5 hover:bg-ink-800 transition shadow-lift"
            >
              <UserRound size={16} /> <span className="text-sm">Sign In</span>
            </Link>
          )}
        </div>

        <button
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="md:hidden grid place-items-center rounded-full bg-ink-900/95 text-white h-11 w-11 shadow-lift"
        >
          <Menu size={20} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-ink-900/60 backdrop-blur-sm z-50"
            />
            <motion.aside
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-ink-900 text-white z-50 p-6 md:p-10 flex flex-col overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <LillyMark className="h-6 w-auto text-brand-red" />
                <button
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                  className="grid place-items-center h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 transition"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="mt-10 flex flex-col gap-1">
                <DrawerLink to="/" label="Home" index={0} onClick={() => setOpen(false)} />
                {(products ?? []).map((p, i) => (
                  <DrawerLink
                    key={p._id}
                    to={`/medication/${p.slug}`}
                    label={p.name}
                    index={i + 1}
                    onClick={() => setOpen(false)}
                  />
                ))}
              </nav>

              <div className="mt-8 border-t border-white/10 pt-6">
                {user ? (
                  <div className="space-y-2">
                    <Link
                      to="/account"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-2xl bg-white/5 hover:bg-white/10 px-4 py-3 transition"
                    >
                      <UserRound size={18} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{user.fullName}</div>
                        <div className="text-xs text-white/60 truncate">{user.email}</div>
                      </div>
                    </Link>
                    <button
                      onClick={() => { setOpen(false); doSignOut(); }}
                      className="w-full flex items-center gap-3 rounded-2xl bg-white/5 hover:bg-white/10 px-4 py-3 transition text-sm"
                    >
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/signin"
                      onClick={() => setOpen(false)}
                      className="rounded-2xl bg-white/10 hover:bg-white/20 px-4 py-3 text-center text-sm font-medium transition"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setOpen(false)}
                      className="rounded-2xl bg-brand-red text-ink-900 hover:bg-brand-red/90 px-4 py-3 text-center text-sm font-medium transition"
                    >
                      Create account
                    </Link>
                  </div>
                )}
              </div>

              <div className="mt-auto pt-8 text-xs text-white/50">
                Pharmacy Eli Lilly · Licensed pharmacist oversight
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

function DrawerLink({
  to,
  label,
  index,
  onClick,
}: {
  to: string;
  label: string;
  index: number;
  onClick: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.08 + index * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <NavLink
        to={to}
        onClick={onClick}
        className={({ isActive }) =>
          cn(
            "block py-3 font-display text-2xl md:text-3xl border-b border-white/10 transition-colors",
            isActive ? "text-brand-red" : "text-white hover:text-brand-red",
          )
        }
      >
        {label}
      </NavLink>
    </motion.div>
  );
}
