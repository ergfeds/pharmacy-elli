import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { LogIn, Mail, Lock } from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useUser } from "@/stores/user";

export default function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useUser((s) => s.setUser);
  const signin = useMutation(api.users.signin);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const redirectTo = (location.state as any)?.from ?? "/account";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await signin({ email, password });
      if (u) {
        setUser({
          _id: u._id as unknown as string,
          email: u.email,
          fullName: u.fullName,
          phone: u.phone,
          dob: u.dob,
        });
        toast.success(`Welcome back, ${u.fullName.split(" ")[0]}`);
        navigate(redirectTo, { replace: true });
      }
    } catch (err: any) {
      toast.error(err?.message ?? "Sign-in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container-x py-20 md:py-28">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md mx-auto card p-8 md:p-10"
      >
        <span className="chip-red">Account</span>
        <h1 className="mt-3 font-display text-3xl font-bold">Sign in</h1>
        <p className="mt-2 text-sm text-ink-500">
          Track orders, view your prescription history, and reorder in one click.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-ink-700">Email</span>
            <div className="relative mt-1">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input pl-9"
                placeholder="you@example.com"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-ink-700">Password</span>
            <div className="relative mt-1">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input pl-9"
                placeholder="••••••••"
              />
            </div>
          </label>

          <button type="submit" disabled={busy} className="btn-primary w-full justify-center">
            <LogIn size={16} /> {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-ink-500 text-center">
          Don't have an account?{" "}
          <Link to="/signup" className="text-brand-red font-medium hover:underline">
            Create one
          </Link>
        </p>
      </motion.div>
    </section>
  );
}
