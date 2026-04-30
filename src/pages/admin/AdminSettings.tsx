import { useEffect, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { KeyRound, Save, MessageCircle, Code2, Bell, Send } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";

export default function AdminSettings() {
  const site = useQuery(api.settings.get, { key: "site" });
  const smtp = useQuery(api.settings.get, { key: "smtp" });
  const payment = useQuery(api.settings.get, { key: "payment_instructions" });
  const scripts = useQuery(api.settings.get, { key: "site_scripts" });
  const notif = useQuery(api.settings.get, { key: "admin_notification" });
  const provider = useQuery(api.settings.get, { key: "email_provider" });
  const adminStatus = useQuery(api.admin.status, {});
  const set = useMutation(api.settings.set);
  const setAdminPassword = useMutation(api.admin.setPassword);
  const sendTestEmail = useAction(api.email.sendTestEmail);

  const [siteName, setSiteName] = useState("Pharmacy Eli Lilly");
  const [supportPhone, setSupportPhone] = useState("");
  const [smtpForm, setSmtpForm] = useState({ host: "", port: 587, user: "", pass: "", from: "" });
  const [paymentText, setPaymentText] = useState("");
  const [headHtml, setHeadHtml] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [savingScripts, setSavingScripts] = useState(false);
  const [notifForm, setNotifForm] = useState({
    enabled: true,
    email: "",
    ccEmails: "" as string, // comma-separated in the UI
  });
  const [savingNotif, setSavingNotif] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [testRecipient, setTestRecipient] = useState("");
  const [providerForm, setProviderForm] = useState({
    kind: "resend" as "resend" | "smtp",
    resendApiKey: "",
    from: "",
  });
  const [savingProvider, setSavingProvider] = useState(false);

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
  useEffect(() => {
    if (notif) {
      const n = notif as any;
      setNotifForm({
        enabled: n.enabled ?? true,
        email: n.email ?? "",
        ccEmails: Array.isArray(n.ccEmails) ? n.ccEmails.join(", ") : "",
      });
    }
  }, [notif]);
  useEffect(() => {
    if (provider) {
      const p = provider as any;
      setProviderForm({
        kind: p.kind === "smtp" ? "smtp" : "resend",
        resendApiKey: p.resendApiKey ?? "",
        from: p.from ?? "",
      });
    }
  }, [provider]);

  async function saveProvider() {
    setSavingProvider(true);
    try {
      await set({
        key: "email_provider",
        value: {
          kind: providerForm.kind,
          resendApiKey: providerForm.resendApiKey.trim() || undefined,
          from: providerForm.from.trim() || undefined,
        },
      });
      toast.success("Email provider saved.");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not save provider.");
    } finally {
      setSavingProvider(false);
    }
  }

  async function runSmtpTest() {
    // The action reads SMTP and admin email live from the DB, so the latest
    // saved values are what get tested. Remind the admin to save first.
    setTestingSmtp(true);
    try {
      const res = await sendTestEmail({
        to: testRecipient.trim() ? testRecipient.trim() : undefined,
      });
      if (res.ok) toast.success(res.message);
      else toast.error(res.message);
    } catch (err: any) {
      toast.error(err?.message ?? "Test failed.");
    } finally {
      setTestingSmtp(false);
    }
  }

  async function saveNotif() {
    if (notifForm.enabled && !notifForm.email.trim()) {
      toast.error("Enter the admin email or turn notifications off.");
      return;
    }
    setSavingNotif(true);
    try {
      await set({
        key: "admin_notification",
        value: {
          enabled: !!notifForm.enabled,
          email: notifForm.email.trim(),
          ccEmails: notifForm.ccEmails
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        },
      });
      toast.success("Order-notification settings saved.");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not save notification settings.");
    } finally {
      setSavingNotif(false);
    }
  }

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
              <Bell size={16} className="text-brand-redDeep" />
              <h3 className="!mb-0">Order email notifications</h3>
            </div>
            <button
              type="button"
              onClick={saveNotif}
              disabled={savingNotif}
              className="btn-primary disabled:opacity-60"
            >
              <Save size={14} /> {savingNotif ? "Saving…" : "Save"}
            </button>
          </div>
          <p className="text-sm text-ink-500 mt-2">
            Get an email every time a customer places an order. Uses the SMTP
            settings configured below — make sure those are filled in too.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Recipient email">
              <input
                type="email"
                className="input"
                placeholder="orders@your-domain.com"
                value={notifForm.email}
                onChange={(e) => setNotifForm((s) => ({ ...s, email: e.target.value }))}
              />
            </Field>
            <Field label="CC (optional, comma-separated)">
              <input
                className="input"
                placeholder="ops@your-domain.com, pharmacist@your-domain.com"
                value={notifForm.ccEmails}
                onChange={(e) => setNotifForm((s) => ({ ...s, ccEmails: e.target.value }))}
              />
            </Field>
            <label className="flex items-center gap-2 text-sm text-ink-700 select-none">
              <input
                type="checkbox"
                className="size-4"
                checked={notifForm.enabled}
                onChange={(e) => setNotifForm((s) => ({ ...s, enabled: e.target.checked }))}
              />
              Enable new-order email notifications
            </label>
            <div className="flex items-center gap-2 text-xs text-ink-500">
              <Send size={12} />
              Use the <strong>"Send test email"</strong> button in the SMTP
              card below to verify delivery.
            </div>
          </div>
          {(!smtp?.host || !smtp?.from) && (
            <p className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              SMTP isn't fully configured yet — fill in <strong>host</strong>,{" "}
              <strong>port</strong>, <strong>user</strong>, <strong>password</strong>,
              and <strong>from</strong> in the SMTP card below before notifications
              can be delivered.
            </p>
          )}
        </div>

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
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Send size={16} className="text-brand-redDeep" />
              <h3 className="!mb-0">Email provider</h3>
            </div>
            <button
              type="button"
              onClick={saveProvider}
              disabled={savingProvider}
              className="btn-primary disabled:opacity-60"
            >
              <Save size={14} /> {savingProvider ? "Saving…" : "Save provider"}
            </button>
          </div>
          <p className="text-sm text-ink-500 mt-2">
            Choose how outgoing email is delivered. <strong>Resend is strongly
            recommended</strong> — Convex's serverless runtime cannot open raw
            SMTP TCP sockets (you'll see <code>getaddrinfo EBUSY</code>{" "}
            errors), but Resend uses HTTPS and works everywhere.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Provider">
              <select
                className="input"
                value={providerForm.kind}
                onChange={(e) =>
                  setProviderForm((s) => ({ ...s, kind: e.target.value as any }))
                }
              >
                <option value="resend">Resend (HTTPS API · recommended)</option>
                <option value="smtp">SMTP (raw — won't work on Convex)</option>
              </select>
            </Field>
            <Field label='From address (e.g. "Pharmacy" &lt;hi@your-domain.com&gt;)'>
              <input
                className="input"
                placeholder='"Pharmacy Eli Lilly" <orders@your-domain.com>'
                value={providerForm.from}
                onChange={(e) => setProviderForm((s) => ({ ...s, from: e.target.value }))}
              />
            </Field>
            {providerForm.kind === "resend" && (
              <Field label="Resend API key">
                <input
                  type="password"
                  className="input"
                  placeholder="re_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  value={providerForm.resendApiKey}
                  onChange={(e) =>
                    setProviderForm((s) => ({ ...s, resendApiKey: e.target.value }))
                  }
                />
              </Field>
            )}
          </div>

          <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
            <strong>Quick setup with Resend (free 3 000 emails/month):</strong>
            <ol className="mt-2 list-decimal pl-5 space-y-1">
              <li>
                Sign up at{" "}
                <a className="underline" href="https://resend.com" target="_blank" rel="noreferrer">
                  resend.com
                </a>
                .
              </li>
              <li>
                Add &amp; verify your domain (or use the sandbox{" "}
                <code>onboarding@resend.dev</code> for tests).
              </li>
              <li>Create an API key and paste it above.</li>
              <li>
                Set your <strong>From address</strong> to something like
                <br />
                <code>"Pharmacy" &lt;orders@your-domain.com&gt;</code>.
              </li>
              <li>Click <strong>Save provider</strong>, then send a test below.</li>
            </ol>
          </div>

          <div className="mt-6 rounded-2xl border border-ink-100 bg-ink-50/40 p-4">
            <div className="flex items-center gap-2">
              <Send size={14} className="text-brand-redDeep" />
              <h4 className="text-sm font-semibold text-ink-900 m-0">Test delivery</h4>
            </div>
            <p className="text-xs text-ink-500 mt-1">
              Sends through the provider you saved above. Leave the address blank
              to use the admin notification recipient.
            </p>
            <div className="mt-3 flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                className="input flex-1"
                placeholder={notifForm.email || "you@example.com"}
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
              />
              <button
                type="button"
                onClick={runSmtpTest}
                disabled={testingSmtp}
                className="btn-primary disabled:opacity-60 whitespace-nowrap"
              >
                <Send size={14} /> {testingSmtp ? "Sending…" : "Send test email"}
              </button>
            </div>
          </div>
        </div>

        <div className="card p-6 md:col-span-2">
          <h3>SMTP (advanced — only for self-hosted Convex)</h3>
          <p className="text-sm text-ink-500 mt-1">
            Used only when <strong>Provider = SMTP</strong> above. Port{" "}
            <strong>465</strong> uses implicit TLS; any other port (e.g.{" "}
            <strong>587</strong>) uses STARTTLS.
          </p>
          <p className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
            ⚠️ SMTP fails on the Convex managed cloud (raw TCP is blocked, e.g.{" "}
            <code>getaddrinfo EBUSY smtp.gmail.com:587</code>). Use the
            Resend provider above instead.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Host"><input className="input" placeholder="smtp.gmail.com" value={smtpForm.host} onChange={(e) => setSmtpForm((s) => ({ ...s, host: e.target.value }))} /></Field>
            <Field label="Port"><input type="number" className="input" placeholder="587" value={smtpForm.port} onChange={(e) => setSmtpForm((s) => ({ ...s, port: +e.target.value }))} /></Field>
            <Field label="User"><input className="input" placeholder="you@gmail.com" value={smtpForm.user} onChange={(e) => setSmtpForm((s) => ({ ...s, user: e.target.value }))} /></Field>
            <Field label="Password"><input type="password" className="input" placeholder="App password (Gmail) or SMTP key" value={smtpForm.pass} onChange={(e) => setSmtpForm((s) => ({ ...s, pass: e.target.value }))} /></Field>
            <Field label="From"><input className="input" value={smtpForm.from} onChange={(e) => setSmtpForm((s) => ({ ...s, from: e.target.value }))} placeholder='"Pharmacy Eli Lilly" <no-reply@your-domain.com>' /></Field>
          </div>

        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return <label className="block"><span className="label">{label}</span>{children}</label>;
}
