import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { KeyRound, Save } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";

export default function AdminSettings() {
  const site = useQuery(api.settings.get, { key: "site" });
  const smtp = useQuery(api.settings.get, { key: "smtp" });
  const payment = useQuery(api.settings.get, { key: "payment_instructions" });
  const adminStatus = useQuery(api.admin.status, {});
  const set = useMutation(api.settings.set);
  const setAdminPassword = useMutation(api.admin.setPassword);

  const [siteName, setSiteName] = useState("Pharmacy Eli Lilly");
  const [supportPhone, setSupportPhone] = useState("");
  const [smtpForm, setSmtpForm] = useState({ host: "", port: 587, user: "", pass: "", from: "" });
  const [paymentText, setPaymentText] = useState("");

  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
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
      await setAdminPassword({
        currentPassword: pwForm.current,
        newPassword: pwForm.next,
      });
      toast.success("Admin password updated.");
      setPwForm({ current: "", next: "", confirm: "" });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not change password.");
    } finally {
      setPwBusy(false);
    }
  }

  useEffect(() => {
    if (site) { setSiteName(site.name ?? ""); setSupportPhone(site.supportPhone ?? ""); }
  }, [site]);
  useEffect(() => { if (smtp) setSmtpForm({ host: smtp.host ?? "", port: smtp.port ?? 587, user: smtp.user ?? "", pass: smtp.pass ?? "", from: smtp.from ?? "" }); }, [smtp]);
  useEffect(() => { if (payment) setPaymentText(payment.text ?? ""); }, [payment]);

  async function saveAll() {
    await Promise.all([
      set({ key: "site", value: { name: siteName, supportPhone } }),
      set({ key: "smtp", value: smtpForm }),
      set({ key: "payment_instructions", value: { text: paymentText } }),
    ]);
    toast.success("Settings saved");
  }

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <span className="chip">Configuration</span>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold">Settings</h1>
        </div>
        <button onClick={saveAll} className="btn-primary"><Save size={16} /> Save all</button>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h3>Site</h3>
          <label className="label mt-4">Site name</label>
          <input className="input" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
          <label className="label mt-4">Support phone</label>
          <input className="input" value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} />
        </div>

        <div className="card p-6">
          <h3>Payment instructions</h3>
          <p className="text-sm text-ink-500 mt-1">Displayed to admin on orders so they can relay to customers.</p>
          <textarea className="input mt-4 min-h-36" value={paymentText} onChange={(e) => setPaymentText(e.target.value)} placeholder="Bank: ..., Account: ..., Reference: {orderNumber}" />
        </div>

        <form onSubmit={changePassword} className="card p-6 md:col-span-2">
          <div className="flex items-center gap-2">
            <KeyRound size={16} className="text-brand-redDeep" />
            <h3 className="!mb-0">Admin password</h3>
          </div>
          <p className="text-sm text-ink-500 mt-1">
            {adminStatus?.hasPassword
              ? "A custom admin password is set. Enter the current password to change it."
              : "No custom password yet — sign in once with the default password \"admin\", then set a strong one here."}
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Field label={adminStatus?.hasPassword ? "Current password" : "Current (default \"admin\")"}>
              <input
                type="password"
                className="input"
                autoComplete="current-password"
                value={pwForm.current}
                onChange={(e) => setPwForm((s) => ({ ...s, current: e.target.value }))}
              />
            </Field>
            <Field label="New password">
              <input
                type="password"
                className="input"
                autoComplete="new-password"
                value={pwForm.next}
                onChange={(e) => setPwForm((s) => ({ ...s, next: e.target.value }))}
              />
            </Field>
            <Field label="Confirm new password">
              <input
                type="password"
                className="input"
                autoComplete="new-password"
                value={pwForm.confirm}
                onChange={(e) => setPwForm((s) => ({ ...s, confirm: e.target.value }))}
              />
            </Field>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
            <p className="text-xs text-ink-500">
              Minimum 6 characters. The password is hashed before being stored — plaintext is never persisted.
            </p>
            <button
              type="submit"
              disabled={pwBusy}
              className="btn-primary disabled:opacity-60"
            >
              <KeyRound size={14} /> {pwBusy ? "Saving…" : "Change password"}
            </button>
          </div>
        </form>

        <div className="card p-6 md:col-span-2">
          <h3>SMTP (email notifications)</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Host"><input className="input" value={smtpForm.host} onChange={(e) => setSmtpForm((s) => ({ ...s, host: e.target.value }))} /></Field>
            <Field label="Port"><input type="number" className="input" value={smtpForm.port} onChange={(e) => setSmtpForm((s) => ({ ...s, port: +e.target.value }))} /></Field>
            <Field label="User"><input className="input" value={smtpForm.user} onChange={(e) => setSmtpForm((s) => ({ ...s, user: e.target.value }))} /></Field>
            <Field label="Password"><input type="password" className="input" value={smtpForm.pass} onChange={(e) => setSmtpForm((s) => ({ ...s, pass: e.target.value }))} /></Field>
            <Field label="From"><input className="input" value={smtpForm.from} onChange={(e) => setSmtpForm((s) => ({ ...s, from: e.target.value }))} placeholder="no-reply@pharmacy.example" /></Field>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="label">{label}</span>{children}</label>;
}
