import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, LogOut, Save, KeyRound, ArrowRight, Receipt, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useUser } from "@/stores/user";
import { formatPrice, formatDate, cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  awaiting_review: "bg-orange-100 text-orange-800",
  paid: "bg-rose-100 text-rose-800",
  fulfilled: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-ink-100 text-ink-700",
};

export default function AccountPage() {
  const navigate = useNavigate();
  const { user, setUser, signOut } = useUser();
  const meId = user?._id ? (user._id as any) : undefined;

  const me = useQuery(api.users.me, meId ? { id: meId } : "skip");
  const orders = useQuery(api.users.myOrders, meId ? { userId: meId } : "skip");
  const updateProfile = useMutation(api.users.updateProfile);
  const changePassword = useMutation(api.users.changePassword);

  const [profile, setProfile] = useState({ fullName: "", phone: "", dob: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    if (!user) navigate("/signin", { replace: true, state: { from: "/account" } });
  }, [user, navigate]);

  useEffect(() => {
    if (me) {
      setProfile({
        fullName: me.fullName ?? "",
        phone: me.phone ?? "",
        dob: me.dob ?? "",
      });
    }
  }, [me]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!meId) return;
    setSavingProfile(true);
    try {
      const updated = await updateProfile({
        id: meId,
        fullName: profile.fullName,
        phone: profile.phone,
        dob: profile.dob,
      });
      if (updated) {
        setUser({
          _id: updated._id as unknown as string,
          email: updated.email,
          fullName: updated.fullName,
          phone: updated.phone,
          dob: updated.dob,
        });
      }
      toast.success("Profile updated.");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function onChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!meId) return;
    if (pwForm.next.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    setPwBusy(true);
    try {
      await changePassword({ id: meId, currentPassword: pwForm.current, newPassword: pwForm.next });
      toast.success("Password updated.");
      setPwForm({ current: "", next: "", confirm: "" });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not change password.");
    } finally {
      setPwBusy(false);
    }
  }

  function doSignOut() {
    signOut();
    toast.success("Signed out");
    navigate("/", { replace: true });
  }

  if (!user) return null;

  const orderCount = orders?.length ?? 0;
  const lifetime =
    orders?.reduce((sum, o) => sum + (o.totalAmount ?? 0), 0) ?? 0;

  return (
    <section className="container-x py-16 md:py-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="chip-red">My account</span>
            <h1 className="mt-3 font-display text-4xl md:text-5xl font-bold">
              Hi, {user.fullName.split(" ")[0]}
            </h1>
            <p className="mt-2 text-ink-500">{user.email}</p>
          </div>
          <button onClick={doSignOut} className="btn-ghost">
            <LogOut size={16} /> Sign out
          </button>
        </div>

        {/* Stats */}
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <Stat icon={<ShoppingBag size={18} />} label="Orders" value={String(orderCount)} />
          <Stat icon={<Receipt size={18} />} label="Lifetime" value={formatPrice(lifetime)} />
          <Stat icon={<Package size={18} />} label="In progress" value={String((orders ?? []).filter((o) => o.status === "pending" || o.status === "awaiting_review" || o.status === "paid").length)} />
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          {/* Orders */}
          <div className="card p-6 md:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">Order history</h2>
              <Link to="/" className="text-sm text-ink-500 hover:text-ink-900">
                Browse medications →
              </Link>
            </div>

            {orders === undefined ? (
              <div className="mt-6 space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-20 rounded-2xl bg-ink-100 animate-pulse" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-ink-200 p-10 text-center">
                <Package className="mx-auto text-ink-400" size={28} />
                <p className="mt-3 font-medium text-ink-900">No orders yet</p>
                <p className="mt-1 text-sm text-ink-500">
                  When you place your first order it will appear here.
                </p>
                <Link to="/" className="btn-primary mt-6 inline-flex">
                  Shop medications
                </Link>
              </div>
            ) : (
              <ul className="mt-6 divide-y divide-ink-100">
                {orders.map((o) => (
                  <li key={o._id} className="py-4 flex items-center gap-4">
                    <div className="hidden md:block flex-none">
                      <div className="h-12 w-12 grid place-items-center rounded-xl bg-brand-red/10 text-brand-redDeep">
                        <Package size={18} />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs text-ink-500">
                          {o.orderNumber}
                        </span>
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wide",
                            STATUS_STYLES[o.status] ?? "bg-ink-100 text-ink-700",
                          )}
                        >
                          {o.status.replace("_", " ")}
                        </span>
                      </div>
                      <div className="mt-1 font-medium text-ink-900 truncate">
                        {o.productName}{" "}
                        <span className="text-ink-500 font-normal">· {o.dosageLabel}</span>
                      </div>
                      <div className="text-xs text-ink-500">
                        {formatDate(o.createdAt)}
                      </div>
                    </div>
                    <div className="text-right flex-none">
                      <div className="font-semibold text-ink-900">
                        {formatPrice(o.totalAmount, o.currency)}
                      </div>
                      <Link
                        to={`/order/${o.orderNumber}`}
                        className="mt-1 inline-flex items-center gap-1 text-xs text-brand-redDeep hover:underline"
                      >
                        View <ArrowRight size={12} />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Profile + password */}
          <div className="space-y-8">
            <form onSubmit={saveProfile} className="card p-6 md:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold">Profile</h2>
              <label className="block">
                <span className="text-xs font-medium text-ink-700">Full name</span>
                <input
                  className="input mt-1"
                  value={profile.fullName}
                  onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-ink-700">Phone</span>
                <input
                  className="input mt-1"
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-ink-700">Date of birth</span>
                <input
                  type="date"
                  className="input mt-1"
                  value={profile.dob}
                  onChange={(e) => setProfile((p) => ({ ...p, dob: e.target.value }))}
                />
              </label>
              <button type="submit" disabled={savingProfile} className="btn-primary w-full justify-center">
                <Save size={16} /> {savingProfile ? "Saving…" : "Save profile"}
              </button>
            </form>

            <form onSubmit={onChangePassword} className="card p-6 md:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold">Change password</h2>
              <input
                type="password"
                className="input"
                placeholder="Current password"
                value={pwForm.current}
                onChange={(e) => setPwForm((p) => ({ ...p, current: e.target.value }))}
                autoComplete="current-password"
              />
              <input
                type="password"
                className="input"
                placeholder="New password"
                value={pwForm.next}
                onChange={(e) => setPwForm((p) => ({ ...p, next: e.target.value }))}
                autoComplete="new-password"
              />
              <input
                type="password"
                className="input"
                placeholder="Confirm new password"
                value={pwForm.confirm}
                onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))}
                autoComplete="new-password"
              />
              <button type="submit" disabled={pwBusy} className="btn-primary w-full justify-center">
                <KeyRound size={16} /> {pwBusy ? "Updating…" : "Update password"}
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className="h-11 w-11 grid place-items-center rounded-xl bg-brand-red/10 text-brand-redDeep">
        {icon}
      </div>
      <div>
        <div className="text-xs uppercase tracking-wide text-ink-500">{label}</div>
        <div className="text-xl font-semibold text-ink-900">{value}</div>
      </div>
    </div>
  );
}
