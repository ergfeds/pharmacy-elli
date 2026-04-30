"use node";
import { action, internalAction } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";
import nodemailer from "nodemailer";

/**
 * Build a configured nodemailer transport from the SMTP settings row.
 * Returns null if SMTP isn't fully configured.
 */
async function buildTransport(ctx: any) {
  const smtp = (await ctx.runQuery(api.settings.get, { key: "smtp" })) as
    | { host?: string; port?: number; user?: string; pass?: string; from?: string }
    | null;
  if (!smtp?.host || !smtp?.from) return { transporter: null, smtp };
  const port = Number(smtp.port ?? 587);
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port,
    secure: port === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass ?? "" } : undefined,
  });
  return { transporter, smtp };
}

/**
 * Public action invoked by the admin "Send test email" button. Verifies SMTP
 * credentials and notification recipient by attempting to deliver a small
 * test message to the configured admin notification address (or to a custom
 * address provided by the caller).
 *
 * Returns a structured result so the UI can show a meaningful success or
 * error toast. We deliberately do NOT throw on SMTP errors — the message is
 * surfaced as `{ ok: false, error }` instead so the admin always sees the
 * underlying problem.
 */
export const sendTestEmail = action({
  args: {
    /** Optional override; defaults to the saved admin notification email. */
    to: v.optional(v.string()),
  },
  handler: async (ctx, { to }): Promise<{ ok: boolean; message: string }> => {
    const { transporter, smtp } = await buildTransport(ctx);
    if (!transporter) {
      return {
        ok: false,
        message:
          "SMTP isn't fully configured. Fill in host, port, user, password, and 'from' in the SMTP card.",
      };
    }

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
      // Verify the SMTP server first — gives a fast, descriptive failure if
      // host/port/credentials are wrong.
      await transporter.verify();

      const info = await transporter.sendMail({
        from: smtp!.from,
        to: recipient,
        subject: `[${siteName}] SMTP test email`,
        text: `This is a test email from ${siteName}.\n\nIf you're reading this, your SMTP credentials are working and order notifications will be delivered to ${recipient}.`,
        html: `
          <div style="font-family:system-ui,-apple-system,sans-serif;max-width:520px;margin:auto">
            <h2 style="color:#4A1620;margin:0 0 6px">SMTP test successful 🎉</h2>
            <p style="color:#475569;margin:0 0 16px">${siteName}</p>
            <p style="font-size:14px;line-height:1.55">
              This is a test email confirming your SMTP credentials are working.
              New-order notifications will be delivered to
              <strong>${recipient}</strong>.
            </p>
            <p style="font-size:12px;color:#94a3b8;margin-top:24px">
              Sent from the admin panel · ${new Date().toUTCString()}
            </p>
          </div>
        `,
      });
      return {
        ok: true,
        message: `Test email sent to ${recipient} (id: ${info.messageId}).`,
      };
    } catch (err: any) {
      console.error("[sendTestEmail] failed:", err);
      return {
        ok: false,
        message: err?.message ?? "Failed to send test email.",
      };
    }
  },
});

/**
 * Sends an email to the admin every time a new order is placed.
 *
 * Configuration is read live from the `settings` table:
 *   - `smtp`               → { host, port, user, pass, from }
 *   - `admin_notification` → { email, enabled, ccEmails? }
 *   - `site`               → { name } (used in subject lines)
 *
 * If either SMTP isn't configured or notifications are disabled / missing the
 * recipient, this action exits silently. Errors during send are logged but
 * never thrown — we don't want a flaky SMTP server to fail the customer's
 * checkout.
 */
export const sendNewOrderEmail = internalAction({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    try {
      const [smtp, notif, site, order] = await Promise.all([
        ctx.runQuery(api.settings.get, { key: "smtp" }),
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
      if (!smtp?.host || !smtp?.from) {
        console.log("[sendNewOrderEmail] SMTP not configured — skipping");
        return;
      }

      const port = Number(smtp.port ?? 587);
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port,
        secure: port === 465, // implicit TLS on 465, STARTTLS otherwise
        auth: smtp.user
          ? { user: smtp.user, pass: smtp.pass ?? "" }
          : undefined,
      });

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
          <p style="color:#475569;margin:0 0 16px">${siteName}</p>
          ${flagged ? `<p style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:8px;padding:10px 12px;font-size:13px">This order needs pharmacist review.</p>` : ""}
          <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5">
            <tr><td style="color:#64748b">Order #</td><td><strong>${order.orderNumber}</strong></td></tr>
            <tr><td style="color:#64748b">Status</td><td>${order.status}</td></tr>
            <tr><td style="color:#64748b">Customer</td><td>${escapeHtml(order.fullName)}</td></tr>
            <tr><td style="color:#64748b">Phone</td><td>${escapeHtml(order.phone ?? "—")}</td></tr>
            <tr><td style="color:#64748b">Email</td><td>${escapeHtml(order.email ?? "—")}</td></tr>
            <tr><td style="color:#64748b">Product</td><td>${escapeHtml(product)} — ${escapeHtml(dosage)}</td></tr>
            <tr><td style="color:#64748b">Plan</td><td>${order.purchaseType}</td></tr>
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
        .filter(Boolean)
        .join(", ");

      const info = await transporter.sendMail({
        from: smtp.from,
        to: recipients,
        subject,
        text,
        html,
      });

      console.log(
        `[sendNewOrderEmail] sent for ${order.orderNumber} → ${recipients} (id=${info.messageId})`,
      );
    } catch (err) {
      // Never let email failures break checkout — just log it.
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
