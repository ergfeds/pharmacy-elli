import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  FileCheck,
  FileWarning,
  Mail,
  Phone,
  Printer,
  Save,
  Trash2,
  X,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import { formatPrice, formatDate, cn } from "@/lib/utils";
import { StatusBadge } from "./AdminDashboard";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "awaiting_review", label: "Awaiting review" },
  { value: "paid", label: "Paid" },
  { value: "fulfilled", label: "Fulfilled" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const order = useQuery(api.orders.get, id ? { id: id as any } : "skip");
  const update = useMutation(api.orders.updateStatus);
  const remove = useMutation(api.orders.remove);

  const [status, setStatus] = useState<string>("pending");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setNotes(order.adminNotes ?? "");
      setPayment(order.paymentInstructions ?? "");
    }
  }, [order]);

  if (order === undefined) return <div className="text-ink-500">Loading…</div>;
  if (order === null) return <div className="text-ink-500">Order not found.</div>;

  const o: any = order;
  const product = o.product;
  const dosage = o.dosage;
  const flagged = o.medical?.flagged === true;
  const noPrescription = !o.hasPrescription;
  const needsReview = flagged || noPrescription;

  async function save() {
    setSaving(true);
    try {
      await update({
        id: id as any,
        status: status as any,
        adminNotes: notes,
        paymentInstructions: payment,
      });
      toast.success("Order updated.");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to update order.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteOrder() {
    const ok = window.confirm(
      `Delete order ${o.orderNumber}? This cannot be undone.`,
    );
    if (!ok) return;
    try {
      await remove({ id: id as any });
      toast.success("Order deleted.");
      navigate("/admin/orders");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to delete order.");
    }
  }

  function copyAll() {
    const lines = [
      `Order ${o.orderNumber}`,
      `Status: ${o.status}`,
      `Customer: ${o.fullName} (DOB ${o.dob})`,
      `Phone: ${o.phone}`,
      o.email && `Email: ${o.email}`,
      `Medication: ${product?.name ?? "—"} · ${dosage?.label ?? "—"}`,
      `Type: ${o.purchaseType}`,
      `Total: ${formatPrice(o.totalAmount)} ${o.currency ?? ""}`,
      `Address: ${o.address}, ${o.city}${o.region ? ", " + o.region : ""} ${o.postalCode ?? ""}`,
      o.deliveryInstructions && `Notes: ${o.deliveryInstructions}`,
    ]
      .filter(Boolean)
      .join("\n");
    navigator.clipboard.writeText(lines).then(
      () => toast.success("Full order copied to clipboard"),
      () => toast.error("Could not copy"),
    );
  }

  return (
    <div className="print:bg-white">
      {/* Top bar */}
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1.5 text-ink-500 hover:text-ink-900 text-sm mb-4 print:hidden"
      >
        <ArrowLeft size={14} /> All orders
      </Link>

      <div className="flex items-start gap-4 flex-wrap">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-3xl md:text-4xl font-bold font-mono">
              {o.orderNumber}
            </h1>
            <StatusBadge status={o.status} />
            {needsReview && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 text-rose-800 px-2.5 py-1 text-xs font-medium">
                <AlertTriangle size={12} />
                {flagged && noPrescription
                  ? "Flagged & no Rx — review needed"
                  : flagged
                    ? "Medical flag — review needed"
                    : "No prescription — review needed"}
              </span>
            )}
          </div>
          <p className="mt-1 text-ink-500 text-sm">
            Placed {formatDate(o.createdAt)}
            {o.updatedAt && o.updatedAt !== o.createdAt && (
              <> · Updated {formatDate(o.updatedAt)}</>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <button onClick={copyAll} className="btn-ghost text-sm">
            <Copy size={14} /> Copy details
          </button>
          <button
            onClick={() => window.print()}
            className="btn-ghost text-sm"
          >
            <Printer size={14} /> Print
          </button>
          <button
            onClick={deleteOrder}
            className="btn-ghost text-sm text-brand-coral hover:bg-rose-50"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Medication */}
          <Card title="Medication">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="font-medium text-ink-900 text-base">
                  {product?.name ?? "—"}
                  {dosage?.label && (
                    <span className="text-ink-500 font-normal"> · {dosage.label}</span>
                  )}
                </div>
                <div className="text-sm text-ink-500 mt-0.5">
                  {[
                    o.purchaseType === "subscription" ? "Subscription" : "One-time",
                    dosage?.cycleLabel,
                    dosage?.form,
                    dosage?.quantity,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
                {product?.requiresPrescription && (
                  <div className="mt-2 text-xs text-ink-500">
                    Prescription required for this medication.
                  </div>
                )}
              </div>
              <div className="text-right">
                <div className="font-display text-2xl font-bold">
                  {formatPrice(o.totalAmount)}
                </div>
                <div className="text-xs text-ink-500">
                  {o.currency ?? "USD"}{" "}
                  · unit {formatPrice(o.unitPrice ?? o.totalAmount)}
                </div>
              </div>
            </div>
          </Card>

          {/* Customer */}
          <Card title="Customer">
            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              <Field label="Full name">{o.fullName}</Field>
              <Field label="Date of birth">{o.dob || "—"}</Field>
              <Field label="Phone">
                <span className="font-medium text-ink-900">{o.phone}</span>
                <div className="mt-1 flex gap-2">
                  <a href={`tel:${o.phone}`} className="btn-ghost text-xs px-2 py-1">
                    <Phone size={12} /> Call
                  </a>
                  <CopyButton value={o.phone} label="Copy" />
                </div>
              </Field>
              <Field label="Email">
                {o.email ? (
                  <>
                    <span className="text-ink-900">{o.email}</span>
                    <div className="mt-1 flex gap-2">
                      <a href={`mailto:${o.email}`} className="btn-ghost text-xs px-2 py-1">
                        <Mail size={12} /> Email
                      </a>
                      <CopyButton value={o.email} label="Copy" />
                    </div>
                  </>
                ) : (
                  <span className="text-ink-500">—</span>
                )}
              </Field>
            </dl>
          </Card>

          {/* Prescription */}
          <Card title="Prescription">
            {o.hasPrescription ? (
              <div>
                <div className="flex items-center gap-2 text-brand-redDeep">
                  <FileCheck size={16} /> Prescription provided
                </div>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
                  <Field label="Prescribing doctor">
                    {o.prescriptionDoctor || "—"}
                  </Field>
                  <Field label="Prescription date">
                    {o.prescriptionDate || "—"}
                  </Field>
                </dl>
                {o.prescriptionUrl ? (
                  <div className="mt-4">
                    <PrescriptionPreview
                      url={o.prescriptionUrl}
                      fileName={o.prescriptionFileName}
                      mime={o.prescriptionMime}
                    />
                  </div>
                ) : (
                  <div className="mt-3 text-xs text-ink-500">
                    No file uploaded.
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 text-brand-coral">
                  <FileWarning size={16} /> No prescription — pharmacist review required
                </div>
                <p className="mt-2 text-sm text-ink-600">
                  Customer completed the medical questionnaire instead. Verify
                  before fulfilling.
                </p>
              </div>
            )}
          </Card>

          {/* Medical questionnaire */}
          {o.medical && (
            <Card
              title="Medical questionnaire"
              hint="Self-declared by the customer at checkout."
              action={
                flagged && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-800 px-2 py-0.5 text-[11px] font-medium">
                    <AlertTriangle size={11} /> Auto-flagged
                  </span>
                )
              }
            >
              {/* Hide the no-prescription clinical Q&A on the Rx path —
                  those fields are never asked when a prescription is on file. */}
              {!o.hasPrescription && (
                <dl className="grid gap-3 sm:grid-cols-2 text-sm">
                  <Field label="Primary condition">{o.medical.condition || "—"}</Field>
                  <Field label="Duration">{o.medical.conditionDuration || "—"}</Field>
                  <Field label="Used this medication before?">
                    {o.medical.usedBefore === undefined
                      ? "—"
                      : o.medical.usedBefore
                        ? "Yes"
                        : "No"}
                  </Field>
                  <Field label="Pregnancy status">
                    {o.medical.pregnancyStatus || "—"}
                  </Field>
                  <Field label="Allergies" span>
                    {o.medical.allergies || "—"}
                  </Field>
                  <Field label="Current medications" span>
                    {o.medical.currentMedications || "—"}
                  </Field>
                  <Field label="Existing conditions" span>
                    {(o.medical.existingConditions ?? []).length > 0
                      ? (o.medical.existingConditions ?? []).join(", ")
                      : "—"}
                  </Field>
                </dl>
              )}

              {(o.medical.currentWeight ||
                o.medical.targetWeight ||
                o.medical.heightCmOrFt ||
                o.medical.exerciseFrequency ||
                o.medical.previousWeightLossAttempts ||
                o.medical.dietaryRestrictions ||
                o.medical.weightGoalNotes) && (
                <div className="mt-6 rounded-2xl bg-rose-50/40 border border-rose-100 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-brand-redDeep mb-3">
                    Weight management
                  </div>
                  <dl className="grid gap-3 sm:grid-cols-2 text-sm">
                    <Field label="Current weight">{o.medical.currentWeight || "—"}</Field>
                    <Field label="Target weight">{o.medical.targetWeight || "—"}</Field>
                    <Field label="Height">{o.medical.heightCmOrFt || "—"}</Field>
                    <Field label="Exercise frequency">{o.medical.exerciseFrequency || "—"}</Field>
                    <Field label="Previous attempts" span>
                      {o.medical.previousWeightLossAttempts || "—"}
                    </Field>
                    <Field label="Dietary restrictions" span>
                      {o.medical.dietaryRestrictions || "—"}
                    </Field>
                    <Field label="Goals & notes" span>
                      {o.medical.weightGoalNotes || "—"}
                    </Field>
                  </dl>
                </div>
              )}
            </Card>
          )}

          {/* Delivery */}
          <Card title="Delivery address">
            <p className="text-ink-900">{o.address}</p>
            <p className="text-ink-500 text-sm">
              {o.city}
              {o.region ? `, ${o.region}` : ""}{" "}
              {o.postalCode}
            </p>
            {o.deliveryInstructions && (
              <p className="mt-3 text-sm text-ink-600 italic">
                "{o.deliveryInstructions}"
              </p>
            )}
            <div className="mt-3">
              <CopyButton
                value={[
                  o.fullName,
                  o.address,
                  `${o.city}${o.region ? ", " + o.region : ""} ${o.postalCode ?? ""}`,
                  o.phone,
                ]
                  .filter(Boolean)
                  .join("\n")}
                label="Copy shipping label"
              />
            </div>
          </Card>

          {/* Customer confirmations */}
          <Card title="Customer confirmations">
            <div className="grid gap-2 text-sm">
              <ConfirmRow ok={!!o.confirmedInfoAccurate} label="Confirmed information is accurate" />
              <ConfirmRow ok={!!o.confirmedRisks} label="Acknowledged risks and side effects" />
              <ConfirmRow ok={!!o.confirmedCompliance} label="Agreed to follow medication instructions" />
            </div>
          </Card>
        </div>

        {/* Workflow sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-6 print:hidden">
          <Card title="Workflow">
            <label className="label mt-1">Status</label>
            <select
              className="input"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <label className="label mt-4">Payment instructions</label>
            <textarea
              className="input min-h-24"
              value={payment}
              onChange={(e) => setPayment(e.target.value)}
              placeholder="Bank transfer details, mobile money number, etc."
            />
            <p className="mt-1 text-xs text-ink-500">
              Visible on the customer order confirmation page.
            </p>

            <label className="label mt-4">Internal notes</label>
            <textarea
              className="input min-h-20"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pharmacist notes, follow-up reminders, etc."
            />
            <p className="mt-1 text-xs text-ink-500">
              Only admins see these notes.
            </p>

            <button
              onClick={save}
              disabled={saving}
              className="btn-primary w-full mt-4 disabled:opacity-60"
            >
              <Save size={16} /> {saving ? "Saving…" : "Save changes"}
            </button>
          </Card>

          <Card title="Quick reach">
            <div className="grid gap-2">
              <a href={`tel:${o.phone}`} className="btn-secondary w-full justify-center text-sm">
                <Phone size={14} /> Call {o.phone}
              </a>
              {o.email && (
                <a href={`mailto:${o.email}`} className="btn-ghost w-full justify-center text-sm">
                  <Mail size={14} /> Email customer
                </a>
              )}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

// ---------------- subcomponents ----------------

function Card({
  title,
  hint,
  action,
  children,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="!mb-0">{title}</h3>
          {hint && <p className="text-xs text-ink-500 mt-0.5">{hint}</p>}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  children,
  span,
}: {
  label: string;
  children: React.ReactNode;
  span?: boolean;
}) {
  return (
    <div className={span ? "sm:col-span-2" : ""}>
      <dt className="text-ink-500 text-xs uppercase tracking-wider">{label}</dt>
      <dd className="text-ink-900 mt-0.5">{children}</dd>
    </div>
  );
}

function ConfirmRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          "h-5 w-5 rounded-full grid place-items-center",
          ok ? "bg-ink-900 text-white" : "bg-rose-100 text-rose-700",
        )}
      >
        {ok ? <Check size={12} /> : <X size={12} />}
      </span>
      <span className={ok ? "text-ink-900" : "text-ink-500"}>{label}</span>
    </div>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(value).then(
          () => {
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          },
          () => toast.error("Could not copy"),
        );
      }}
      className="btn-ghost text-xs px-2 py-1"
    >
      {done ? <Check size={12} /> : <Copy size={12} />} {done ? "Copied" : label}
    </button>
  );
}

function PrescriptionPreview({
  url,
  fileName,
  mime,
}: {
  url: string;
  fileName?: string;
  mime?: string;
}) {
  // Prefer the stored MIME type (set when the customer uploaded). Fall back to
  // matching the URL extension and finally the original filename extension.
  const lookup = `${mime ?? ""} ${url} ${fileName ?? ""}`.toLowerCase();
  const isImage =
    (mime?.startsWith("image/") ?? false) ||
    /\.(png|jpe?g|gif|webp|avif|bmp|svg)(\?|$|\s)/i.test(lookup);
  const isPdf =
    mime === "application/pdf" || /\.pdf(\?|$|\s)/i.test(lookup);

  const display = fileName || url;
  return (
    <div className="rounded-2xl border border-ink-200 overflow-hidden bg-ink-50">
      {isImage ? (
        <a href={url} target="_blank" rel="noreferrer">
          <img
            src={url}
            alt={fileName || "Prescription"}
            className="w-full max-h-[420px] object-contain bg-white"
            loading="lazy"
          />
        </a>
      ) : isPdf ? (
        <iframe
          src={url}
          title={fileName || "Prescription PDF"}
          className="w-full h-[480px] bg-white"
        />
      ) : (
        <div className="p-6 text-center text-sm text-ink-600">
          Preview not available for this file type.{" "}
          <a href={url} target="_blank" rel="noreferrer" className="underline text-brand-redDeep">
            Open in new tab
          </a>
          .
        </div>
      )}
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-white border-t border-ink-100">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-ink-700 hover:underline truncate"
          title={url}
        >
          {display}
        </a>
        <div className="flex items-center gap-2">
          <a
            href={url}
            download={fileName || true}
            className="btn-ghost text-xs px-2 py-1"
            target="_blank"
            rel="noreferrer"
          >
            <Download size={12} /> Download
          </a>
          <CopyButton value={url} label="Copy URL" />
        </div>
      </div>
    </div>
  );
}
