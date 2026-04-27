import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { useAdmin } from "@/stores/admin";
import { LillyMark } from "@/components/brand/LillyMark";
import { api } from "../../../convex/_generated/api";

export default function AdminLogin() {
  const navigate = useNavigate();
  const setAuthed = useAdmin((s) => s.setAuthed);
  const verify = useMutation(api.admin.verify);
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const ok = await verify({ password: pw });
      if (ok) {
        setAuthed(true);
        toast.success("Signed in");
        navigate("/admin", { replace: true });
      } else {
        toast.error("Incorrect password");
      }
    } catch (err: any) {
      toast.error(err?.message ?? "Sign-in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-navyDeep text-white grid place-items-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8">
          <LillyMark className="h-7 w-auto text-brand-red" />
          <span className="font-display text-xl font-bold">Pharmacy Admin</span>
        </div>
        <h2 className="font-display">Sign in.</h2>
        <p className="mt-2 text-white/70">Enter the admin password to continue.</p>
        <label className="block mt-8">
          <span className="text-sm text-white/80">Password</span>
          <div className="mt-1 relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="password"
              autoFocus
              className="w-full rounded-2xl bg-white/10 border border-white/15 pl-10 pr-4 py-3 text-white placeholder:text-white/40 focus:border-brand-red focus:bg-white/15 outline-none"
              placeholder="••••••••"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
          </div>
        </label>
        <button type="submit" disabled={busy} className="btn-primary w-full mt-6 disabled:opacity-60">
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="mt-4 text-xs text-white/50">
          Default password: <code>admin</code>. Change it from{" "}
          <span className="text-white/70">Settings → Admin password</span>{" "}
          after your first sign-in.
        </p>
      </form>
    </div>
  );
}
