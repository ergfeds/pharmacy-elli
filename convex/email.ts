"use node";
import { action, internalAction } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";
import nodemailer from "nodemailer";

/**
 * Email delivery layer.
 *
 * Two providers are supported:
 *
 *  - **Resend** (recommended) — HTTP API at api.resend.com. Works from any
 *    serverless / sandboxed environment because it uses standard HTTPS.
 *  - **SMTP** (fallback) — uses nodemailer over raw TCP. Note: this will
 *    NOT work from Convex's Node action sandbox (raw TCP is blocked, you'll
 *    see `getaddrinfo EBUSY` or similar) — keep it for self-hosted setups.
 *
 * Provider config lives in the `settings` table:
 *   - `email_provider` → { kind: 'resend' | 'smtp', resendApiKey?, from? }
 *   - `smtp`           → { host, port, user, pass, from }
 *   - `admin_notification` → { email, enabled, ccEmails? }
 *   - `site`           → { name }
 */

type EmailProvider =
  | { kind: "resend"; resendApiKey?: string; from?: string }
  | { kind: "smtp"; from?: string };

type EmailMessage = {
  to: string[];
  subject: string;
  html: string;
  text: string;
};

async function getProvider(ctx: any): Promise<{
  provider: EmailProvider;
  smtp: any;
}> {
  const [provider, smtp] = await Promise.all([
    ctx.runQuery(api.settings.get, { key: "email_provider" }),
    ctx.runQuery(api.settings.get, { key: "smtp" }),
  ]);
  if (provider?.kind === "resend") return { provider, smtp };
  // Backward-compat: if no provider chosen, fall back to SMTP.
  return { provider: { kind: "smtp", from: smtp?.from }, smtp };
}

async function sendViaResend(
  apiKey: string,
  from: string,
  msg: EmailMessage,
): Promise<string> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: msg.to,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend ${res.status}: ${body || res.statusText}`);
  }
  const data = (await res.json()) as { id?: string };
  return data.id ?? "(no-id)";
}

async function sendViaSmtp(
  smtp: { host?: string; port?: number; user?: string; pass?: string; from?: string },
  msg: EmailMessage,
): Promise<string> {
  if (!smtp?.host || !smtp?.from) {
    throw new Error(
      "SMTP not fully configured. Set host, port, user, password and from.",
    );
  }
  const port = Number(smtp.port ?? 587);
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port,
    secure: port === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass ?? "" } : undefined,
  });
  await transporter.verify();
  const info = await transporter.sendMail({
    from: smtp.from,
    to: msg.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
  });
  return info.messageId ?? "(no-id)";
}

async function dispatch(
  ctx: any,
  msg: EmailMessage,
): Promise<{ id: string; via: "resend" | "smtp" }> {
  const { provider, smtp } = await getProvider(ctx);

  if (provider.kind === "resend") {
    const apiKey = provider.resendApiKey?.trim();
    if (!apiKey) {
      throw new Error(
        "Resend selected but no API key set. Paste your Resend API key in admin settings.",
      );
    }
    const from = (provider.from || smtp?.from || "").trim();
    if (!from) {
      throw new Error(
        "No 'from' address. Set it on the email-provider card (e.g. \"Pharmacy <no-reply@your-domain.com>\").",
      );
    }
    const id = await sendViaResend(apiKey, from, msg);
    return { id, via: "resend" };
  }

  const id = await sendViaSmtp(smtp, msg);
  return { id, via: "smtp" };
}

/* ── Public action: SMTP / Resend test from admin settings ─────────────── */

export const sendTestEmail = action({
  args: {
    /** Optional override; defaults to the saved admin notification email. */
    to: v.optional(v.string()),
  },
  handler: async (
    ctx,
    { to },
  ): Promise<{ ok: boolean; message: string; via?: "resend" | "smtp" }> => {
    const notif = (await ctx.runQuery(api.settings.get, {
      key: "admin_notification",
    })) as { email?: string } | null;
    const recipient = (to ?? notif?.email ?? "").trim();
    if (!recipient) {
      return {
        ok: false,
        message:
          "No recipient. Save your admin notification email first, or pass an address.",
      };
    }

    const site = (await ctx.runQuery(api.settings.get, { key: "site" })) as
      | { name?: string }
      | null;
    const siteName = site?.name ?? "Pharmacy Eli Lilly";

    try {
      const { id, via } = await dispatch(ctx, {
        to: [recipient],
        subject: `[${siteName}] Email delivery test`,
        text: `If you're reading this, ${siteName} can deliver email.\n\nNew-order notifications will be sent to ${recipient}.`,
        html: `
          <div style="font-family:system-ui,-apple-system,sans-serif;max-width:520px;margin:auto">
            <h2 style="color:#4A1620;margin:0 0 6px">Email delivery successful 🎉</h2>
            <p style="color:#475569;margin:0 0 16px">${escapeHtml(siteName)}</p>
            <p style="font-size:14px;line-height:1.55">
              This is a test email confirming your email provider is working.
              New-order notifications will be delivered to
              <strong>${escapeHtml(recipient)}</strong>.
            </p>
            <p style="font-size:12px;color:#94a3b8;margin-top:24px">
              Sent from the admin panel · ${new Date().toUTCString()}
            </p>
          </div>
        `,
      });
      return {
        ok: true,
        via,
        message: `Test email delivered via ${via} to ${recipient} (id: ${id}).`,
      };
    } catch (err: any) {
      console.error("[sendTestEmail] failed:", err);
      return { ok: false, message: err?.message ?? "Failed to send test email." };
    }
  },
});

/* ── Internal action: send admin notification on every new order ───────── */

export const sendNewOrderEmail = internalAction({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    try {
      const [notif, site, order] = await Promise.all([
        ctx.runQuery(api.settings.get, { key: "admin_notification" }),
        ctx.runQuery(api.settings.get, { key: "site" }),
        ctx.runQuery(api.orders.get, { id: orderId }),
      ]);

      if (!order) {
        console.log("[sendNewOrderEmail] order not found", orderId);
        return;
      }
      if (!notif?.enabled || !notif?.email) {
        console.log("[sendNewOrderEmail] notifications disabled or no recipient");
        return;
      }

      const siteName = site?.name ?? "Pharmacy Eli Lilly";
      const product = (order as any).product?.name ?? "—";
      const dosage = (order as any).dosage?.label ?? "—";
      const total = ((order.totalAmount ?? 0) / 100).toFixed(2);
      const flagged =
        order.status === "awaiting_review" ||
        (order as any).medical?.flagged === true;
      const subject = `${flagged ? "⚠️  " : ""}New order ${order.orderNumber} · ${product}`;

      const html = `
        <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:auto">
          <h2 style="color:#4A1620;margin:0 0 4px">New order received</h2>
          <p style="color:#475569;margin:0 0 16px">${escapeHtml(siteName)}</p>
          ${flagged ? `<p style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:8px;padding:10px 12px;font-size:13px">This order needs pharmacist review.</p>` : ""}
          <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5">
            <tr><td style="color:#64748b">Order #</td><td><strong>${escapeHtml(order.orderNumber)}</strong></td></tr>
            <tr><td style="color:#64748b">Status</td><td>${escapeHtml(order.status)}</td></tr>
            <tr><td style="color:#64748b">Customer</td><td>${escapeHtml(order.fullName)}</td></tr>
            <tr><td style="color:#64748b">Phone</td><td>${escapeHtml(order.phone ?? "—")}</td></tr>
            <tr><td style="color:#64748b">Email</td><td>${escapeHtml(order.email ?? "—")}</td></tr>
            <tr><td style="color:#64748b">Product</td><td>${escapeHtml(product)} — ${escapeHtml(dosage)}</td></tr>
            <tr><td style="color:#64748b">Plan</td><td>${escapeHtml(order.purchaseType)}</td></tr>
            <tr><td style="color:#64748b">Total</td><td><strong>$${total}</strong></td></tr>
            <tr><td style="color:#64748b">Prescription</td><td>${order.hasPrescription ? "Provided" : "Not provided"}</td></tr>
            ${order.hasPrescription && order.prescriptionUrl ? `<tr><td style="color:#64748b">Rx file</td><td><a href="${order.prescriptionUrl}">${escapeHtml(order.prescriptionFileName ?? "View")}</a></td></tr>` : ""}
            ${(order as any).medical?.currentWeight ? `<tr><td style="color:#64748b">Current weight</td><td>${escapeHtml((order as any).medical.currentWeight)}</td></tr>` : ""}
            ${(order as any).medical?.targetWeight ? `<tr><td style="color:#64748b">Goal weight</td><td>${escapeHtml((order as any).medical.targetWeight)}</td></tr>` : ""}
            <tr><td style="color:#64748b">Address</td><td>${escapeHtml(order.address ?? "")}, ${escapeHtml(order.city ?? "")} ${escapeHtml(order.postalCode ?? "")}</td></tr>
          </table>
          <p style="margin-top:20px;font-size:12px;color:#64748b">
            Open the order in your admin dashboard to review documents, update status, or contact the customer.
          </p>
        </div>
      `;

      const text =
        `New order ${order.orderNumber}\n` +
        `Customer: ${order.fullName} (${order.email ?? "no email"} / ${order.phone ?? "no phone"})\n` +
        `Product: ${product} — ${dosage} (${order.purchaseType})\n` +
        `Total: $${total}\n` +
        `Status: ${order.status}\n` +
        `Prescription: ${order.hasPrescription ? "Provided" : "Not provided"}\n`;

      const recipients = [notif.email, ...((notif.ccEmails as string[]) ?? [])]
        .map((s) => (s ?? "").trim())
        .filter(Boolean);

      const { id, via } = await dispatch(ctx, { to: recipients, subject, html, text });
      console.log(
        `[sendNewOrderEmail] sent for ${order.orderNumber} via ${via} → ${recipients.join(", ")} (id=${id})`,
      );
    } catch (err) {
      console.error("[sendNewOrderEmail] failed:", err);
    }
  },
});

function escapeHtml(s: string): string {
  if (!s) return "";
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
