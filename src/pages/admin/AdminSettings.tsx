import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { KeyRound, Save, MessageCircle, Code2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";

export default function AdminSettings() {
  const site = useQuery(api.settings.get, { key: "site" });
  const smtp = useQuery(api.settings.get, { key: "smtp" });
  const payment = useQuery(api.settings.get, { key: "payment_instructions" });
  const scripts = useQuery(api.settings.get, { key: "site_scripts" });
  const adminStatus = useQuery(api.admin.status, {});
  const set = useMutation(api.settings.set);
  const setAdminPassword = useMutation(api.admin.setPassword);

  const [siteName, setSiteName] = useState("Pharmacy Eli Lilly");
  const [supportPhone, setSupportPhone] = useState("");
  const [smtpForm, setSmtpForm] = useState({ host: "", port: 587, user: "", pass: "", from: "" });
  const [paymentText, setPaymentText] = useState("");
  const [headHtml, setHeadHtml] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [savingScripts, setSavingScripts] = useState(false);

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
  useEffect(() => {
    if (scripts) {
      setHeadHtml((scripts as any).headHtml ?? "");
      setBodyHtml((scripts as any).bodyHtml ?? "");
    }
  }, [scripts]);

  async function saveScripts() {
    setSavingScripts(true);
    try {
      await set({
        key: "site_scripts",
        value: { headHtml: headHtml.trim(), bodyHtml: bodyHtml.trim() },
      });
      toast.success("Live chat / scripts saved. Reload customer pages to verify.");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not save snippets.");
    } finally {
      setSavingScripts(false);
    }
  }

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
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <MessageCircle size={16} className="text-brand-redDeep" />
              <h3 className="!mb-0">Live chat &amp; custom scripts</h3>
            </div>
            <button
              type="button"
              onClick={saveScripts}
              disabled={savingScripts}
              className="btn-primary disabled:opacity-60"
            >
              <Save size={14} /> {savingScripts ? "Saving…" : "Save snippets"}
            </button>
          </div>
          <p className="text-sm text-ink-500 mt-2">
            Paste the install snippet from Tawk.to, Crisp, Intercom, Drift, Tidio, LiveChat,
            HubSpot, Zendesk, or any other widget. HTML and <code className="px-1 rounded bg-ink-100 text-[12px]">&lt;script&gt;</code>{" "}
            tags are supported. Snippets render on all <strong>customer-facing pages</strong>{" "}
            (home, products, checkout, account) and are skipped inside the admin panel.
          </p>

          <details className="mt-3 text-xs text-ink-500">
            <summary className="cursor-pointer select-none hover:text-ink-900">
              Where do I get the snippet from my chat provider?
            </summary>
            <ul className="mt-2 list-disc pl-5 space-y-1">
              <li><strong>Tawk.to</strong>: Admin → Channels → Chat Widget → copy "Widget Code".</li>
              <li><strong>Crisp</strong>: Settings → Website Settings → "Set up Crisp".</li>
              <li><strong>Intercom</strong>: Settings → Installation → "Web" → copy snippet.</li>
              <li><strong>Drift</strong>: Settings → App Settings → Install → "JavaScript snippet".</li>
              <li><strong>Tidio</strong>: Settings → Installation → "Manual installation".</li>
            </ul>
          </details>

          <div className="mt-4 grid gap-4">
            <Field label={<span className="inline-flex items-center gap-1.5"><Code2 size={12} /> Head snippet (loaded inside &lt;head&gt;)</span>}>
              <textarea
                className="input font-mono text-xs min-h-32"
                spellCheck={false}
                value={headHtml}
                onChange={(e) => setHeadHtml(e.target.value)}
                placeholder={`<!-- Example: Tawk.to live chat -->\n<script>\n  var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();\n  (function(){\n    var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];\n    s1.async=true;\n    s1.src='https://embed.tawk.to/XXXXXXXXXXXX/default';\n    s1.charset='UTF-8';\n    s1.setAttribute('crossorigin','*');\n    s0.parentNode.insertBefore(s1,s0);\n  })();\n</script>`}
              />
            </Field>
            <Field label={<span className="inline-flex items-center gap-1.5"><Code2 size={12} /> Body snippet (loaded at end of &lt;body&gt;)</span>}>
              <textarea
                className="input font-mono text-xs min-h-32"
                spellCheck={false}
                value={bodyHtml}
                onChange={(e) => setBodyHtml(e.target.value)}
                placeholder={`<!-- Example: Crisp chat (body) -->\n<script type="text/javascript">\n  window.$crisp=[];window.CRISP_WEBSITE_ID="YOUR-CRISP-ID";\n  (function(){var d=document;var s=d.createElement("script");\n   s.src="https://client.crisp.chat/l.js";s.async=1;\n   d.getElementsByTagName("head")[0].appendChild(s);})();\n</script>`}
              />
            </Field>
          </div>

          <p className="mt-4 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
            Heads-up: snippets you paste here run with full JavaScript privileges on every
            customer page. Only paste code from providers you trust.
          </p>
        </div>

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

function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return <label className="block"><span className="label">{label}</span>{children}</label>;
}
