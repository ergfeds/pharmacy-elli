import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus, Mail, Lock, User, Phone } from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useUser } from "@/stores/user";

export default function SignUpPage() {
  const navigate = useNavigate();
  const setUser = useUser((s) => s.setUser);
  const signup = useMutation(api.users.signup);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [busy, setBusy] = useState(false);

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const u = await signup({
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        phone: form.phone || undefined,
      });
      if (u) {
        setUser({
          _id: u._id as unknown as string,
          email: u.email,
          fullName: u.fullName,
          phone: u.phone,
          dob: u.dob,
        });
        toast.success("Account created");
        navigate("/account", { replace: true });
      }
    } catch (err: any) {
      toast.error(err?.message ?? "Could not create account");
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
        <h1 className="mt-3 font-display text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-sm text-ink-500">
          Save your details for faster checkout and access your order history any time.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <Field icon={<User size={16} />} label="Full name" required value={form.fullName} onChange={(v) => set("fullName", v)} placeholder="Jane Doe" autoComplete="name" />
          <Field icon={<Mail size={16} />} label="Email" required type="email" value={form.email} onChange={(v) => set("email", v)} placeholder="you@example.com" autoComplete="email" />
          <Field icon={<Phone size={16} />} label="Phone (optional)" value={form.phone} onChange={(v) => set("phone", v)} placeholder="+1 555 123 4567" autoComplete="tel" />
          <Field icon={<Lock size={16} />} label="Password" required type="password" value={form.password} onChange={(v) => set("password", v)} placeholder="At least 6 characters" autoComplete="new-password" />
          <Field icon={<Lock size={16} />} label="Confirm password" required type="password" value={form.confirm} onChange={(v) => set("confirm", v)} placeholder="Repeat password" autoComplete="new-password" />

          <button type="submit" disabled={busy} className="btn-primary w-full justify-center">
            <UserPlus size={16} /> {busy ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-ink-500 text-center">
          Already have an account?{" "}
          <Link to="/signin" className="text-brand-red font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </section>
  );
}

function Field({
  icon,
  label,
  required,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  icon: React.ReactNode;
  label: string;
  required?: boolean;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-ink-700">{label}</span>
      <div className="relative mt-1">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">{icon}</span>
        <input
          type={type}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input pl-9"
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
      </div>
    </label>
  );
}
