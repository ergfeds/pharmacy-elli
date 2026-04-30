import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, ArrowRight, Check, Edit2, FileCheck, FileWarning, Upload, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../convex/_generated/api";
import { useCheckout, type CheckoutState } from "@/stores/checkout";
import { useUser } from "@/stores/user";
import { formatPrice, cn } from "@/lib/utils";
import PageHero from "@/components/layout/PageHero";

const STEPS = [
  "Basic info",
  "Prescription",
  "Safety",
  "Delivery",
  "Review",
];

// Generic baseline. Product-form-specific risky conditions are appended below.
const GENERIC_CONDITIONS = [
  "High blood pressure", "High cholesterol", "Heart disease",
  "Liver disease", "Kidney disease", "Thyroid disorder",
  "Diabetes type 2", "Depression",
];

// Product-type-specific "risky" conditions that auto-flag the order for
// pharmacist review when self-declared.
const INJECTABLE_RISKY = [
  "Medullary thyroid cancer (MTC)",
  "Multiple Endocrine Neoplasia syndrome type 2 (MEN 2)",
  "History of pancreatitis",
  "Severe kidney disease",
  "Pregnancy",
  "Breastfeeding",
];
const ORAL_RISKY = [
  "Severe liver disease",
  "Severe kidney disease",
  "History of pancreatitis",
  "Pregnancy",
  "Breastfeeding",
];
const TOPICAL_RISKY = ["Pregnancy", "Breastfeeding"];

function riskyFor(type?: string): string[] {
  if (type === "injectable") return INJECTABLE_RISKY;
  if (type === "topical" || type === "nasal_spray") return TOPICAL_RISKY;
  return ORAL_RISKY; // tablet, capsule, oral_solution, unknown
}
function conditionsFor(type?: string): string[] {
  return [...GENERIC_CONDITIONS, ...riskyFor(type)];
}

export default function CheckoutPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const product = useQuery(api.products.getBySlug, slug ? { slug } : "skip");
  const createOrder = useMutation(api.orders.create);
  const c = useCheckout();
  const user = useUser((s) => s.user);

  // Pre-fill contact details from the signed-in customer's profile.
  useEffect(() => {
    if (!user) return;
    const patch: Partial<CheckoutState> = {};
    if (!c.fullName && user.fullName) patch.fullName = user.fullName;
    if (!c.phone && user.phone) patch.phone = user.phone;
    if (!c.dob && user.dob) patch.dob = user.dob;
    if (!c.email && user.email) patch.email = user.email;
    if (Object.keys(patch).length) c.set(patch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Progress across 6 conceptual stages (1=basic, 2=product/rx-check, 3=rx-or-med, 4=safety, 5=delivery, 6=review)
  const totalSteps = 6;

  useEffect(() => {
    if (product && c.productSlug !== product.slug) {
      c.resetProductBoundFields();
      c.set({
        productId: product._id,
        productSlug: product.slug,
        productName: product.name,
        dosageId: product.dosages[0]?._id,
        dosageLabel: product.dosages[0]?.label,
        unitPriceCents: product.dosages[0]?.oneTimePrice,
        currentStep: 1,
      });
    }
  }, [product]);

  const selectedDosage = useMemo(
    () => product?.dosages.find((d: any) => d._id === c.dosageId) ?? product?.dosages[0],
    [product, c.dosageId],
  );

  if (!product) return <div className="min-h-screen grid place-items-center">Loading…</div>;

  const step = c.currentStep;

  function next() {
    if (step < totalSteps) c.set({ currentStep: step + 1 });
  }
  function prev() {
    if (step > 1) c.set({ currentStep: step - 1 });
  }

  async function submit() {
    if (!product || !selectedDosage) return;
    try {
      const risky = riskyFor(product.type);
      // Always flag for pharmacist review if the user has no prescription on an
      // Rx-required medication, OR if they declared any risky condition.
      const flagged =
        (c.medical?.existingConditions ?? []).some((x) => risky.includes(x)) ||
        (!!product.requiresPrescription && !c.hasPrescription);
      const res = await createOrder({
        userId: user?._id ? (user._id as any) : undefined,
        productId: product._id as any,
        dosageId: selectedDosage._id as any,
        purchaseType: c.purchaseType,
        fullName: c.fullName,
        dob: c.dob,
        phone: c.phone,
        email: c.email || undefined,
        hasPrescription: !!c.hasPrescription,
        prescriptionUrl: c.prescriptionUrl,
        prescriptionFileName: c.prescriptionFileName,
        prescriptionMime: c.prescriptionMime,
        prescriptionDoctor: c.prescriptionDoctor,
        prescriptionDate: c.prescriptionDate,
        // Always send the medical block — it carries the weight-management
        // questionnaire (current weight, goal, etc.) which the pharmacist
        // needs even on the prescription-upload path. The auto-flag only
        // applies when the customer chose the no-prescription path.
        medical: { ...c.medical, flagged: !c.hasPrescription && flagged },
        confirmedInfoAccurate: c.confirmedInfoAccurate,
        confirmedRisks: c.confirmedRisks,
        confirmedCompliance: c.confirmedCompliance,
        address: c.address,
        city: c.city,
        region: c.region || undefined,
        postalCode: c.postalCode || undefined,
        deliveryInstructions: c.deliveryInstructions || undefined,
        currency: "USD",
      });
      toast.success(`Order ${res.orderNumber} placed`);
      c.resetAll();
      navigate(`/order/${res.orderNumber}`);
    } catch (e: any) {
      toast.error(e.message ?? "Failed to place order");
    }
  }

  return (
    <div className="min-h-screen bg-ink-50">
      <PageHero
        eyebrow="Checkout"
        title={`Order ${product.name}.`}
        subtitle={`Secure checkout in ${totalSteps} short steps. Reviewed by a licensed pharmacist before it ships.`}
        accent={product.accentColor ?? "#FCA5A5"}
      />
      <div className="container-x py-10 md:py-16 grid lg:grid-cols-[1fr_380px] gap-8 items-start">
        <div>
          <Link to={`/medication/${product.slug}`} className="inline-flex items-center gap-1.5 text-ink-500 hover:text-ink-900 text-sm mb-6">
            <ArrowLeft size={14} /> Back to product
          </Link>

          <ProgressBar step={step} total={totalSteps} />

          <div className="card p-6 md:p-10 mt-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {step === 1 && <Stage1Basic />}
                {step === 2 && <Stage2Prescription product={product} />}
                {step === 3 && (c.hasPrescription ? <Stage3Upload /> : <Stage3Medical product={product} />)}
                {step === 4 && <Stage4Safety />}
                {step === 5 && <Stage5Delivery />}
                {step === 6 && <Stage6Review product={product} onEdit={(s: number) => c.set({ currentStep: s })} />}
              </motion.div>
            </AnimatePresence>

            <div className="mt-10 flex items-center justify-between gap-3">
              <button onClick={prev} disabled={step === 1} className="btn-ghost">
                <ArrowLeft size={16} /> Back
              </button>
              {step < totalSteps ? (
                <button onClick={next} disabled={!canContinue(step, c, product)} className="btn-primary">
                  Continue <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  onClick={submit}
                  disabled={!c.confirmedCompliance}
                  className="btn-primary"
                >
                  Place order <Check size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* STICKY SUMMARY */}
        <aside className="lg:sticky lg:top-6">
          <div className="card p-6">
            <div className="text-xs uppercase tracking-wider text-ink-500">Your order</div>
            <div className="mt-2 font-display text-xl font-semibold text-ink-900">{product.name}</div>
            <div className="text-sm text-ink-500">{selectedDosage?.label}</div>
            <div className="mt-1 text-xs text-ink-500">{c.purchaseType === "subscription" ? "Subscription" : "One-time"}</div>

            <div className="mt-4 flex items-baseline justify-between border-t border-ink-100 pt-4">
              <span className="text-sm text-ink-600">Subtotal</span>
              <span className="font-semibold text-ink-900">{formatPrice(c.unitPriceCents ?? 0)}</span>
            </div>

            <button
              onClick={() => navigate(`/medication/${product.slug}`)}
              className="mt-4 text-xs text-ink-500 hover:text-ink-900 inline-flex items-center gap-1"
            >
              <Edit2 size={12} /> Change product or dosage
            </button>

            <div className="mt-6 rounded-xl bg-ink-50 p-3 text-xs text-ink-500">
              <strong className="text-ink-700">No online payment.</strong> After you submit,
              our team will contact you with payment instructions. Status updates as
              <em> Pending → Paid</em>.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function canContinue(step: number, c: CheckoutState, _product: any): boolean {
  if (step === 1) return !!(c.fullName && c.dob && c.phone);
  // Step 2: user just has to pick a path (yes-prescription or no-prescription).
  // Rx-required products are allowed through the no-prescription path; the
  // order will be flagged for pharmacist review.
  if (step === 2) return c.hasPrescription !== null;
  if (step === 3) {
    // Weight-loss data is required on every path so the pharmacist always
    // sees current weight / goal weight on the order.
    const hasWeightInfo = !!(c.medical?.currentWeight && c.medical?.targetWeight);
    if (c.hasPrescription) return !!c.prescriptionUrl && hasWeightInfo;
    return !!(
      c.medical?.condition &&
      c.medical?.conditionDuration &&
      hasWeightInfo
    );
  }
  if (step === 4) return c.confirmedInfoAccurate && c.confirmedRisks;
  if (step === 5) return !!(c.address && c.city);
  return true;
}

function ProgressBar({ step, total }: { step: number; total: number }) {
  const pct = (step / total) * 100;
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-ink-500 mb-2">
        <span>Step {step} of {total}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-ink-100 overflow-hidden">
        <motion.div
          className="h-full bg-brand-red"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}

/* ===== Stages ===== */

function Stage1Basic() {
  const c = useCheckout();
  return (
    <div>
      <h2 className="font-display">About you.</h2>
      <p className="mt-2 text-ink-500">Quick basics so we can contact you about your order.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Field label="Full name" required>
          <input className="input" value={c.fullName} onChange={(e) => c.set({ fullName: e.target.value })} />
        </Field>
        <Field label="Date of birth" required>
          <input type="date" className="input" value={c.dob} onChange={(e) => c.set({ dob: e.target.value })} />
        </Field>
        <Field label="Phone (required for delivery)" required>
          <input type="tel" className="input" value={c.phone} onChange={(e) => c.set({ phone: e.target.value })} placeholder="+1 555 000 0000" />
        </Field>
        <Field label="Email (optional but recommended)">
          <input type="email" className="input" value={c.email} onChange={(e) => c.set({ email: e.target.value })} />
        </Field>
      </div>
    </div>
  );
}

function Stage2Prescription({ product }: { product: any }) {
  const c = useCheckout();
  const rxRequired = !!product.requiresPrescription;

  const options = [
    {
      id: true,
      title: "Yes, I have a prescription",
      desc: "Upload your doctor's prescription next.",
      I: FileCheck,
    },
    {
      id: false,
      title: rxRequired ? "No — I'd like a pharmacist to review" : "No prescription",
      desc: rxRequired
        ? "We'll collect a short medical history. A licensed pharmacist reviews it before your order ships (order enters 'awaiting review')."
        : "Answer a short medical questionnaire and we'll get your order out quickly.",
      I: FileWarning,
    },
  ];
  return (
    <div>
      <h2 className="font-display">Do you have a prescription?</h2>
      <p className="mt-2 text-ink-500">
        {rxRequired ? (
          <>
            <span className="font-medium text-ink-900">{product.name}</span> normally
            requires a prescription. If you don't have one, you can still order —
            we'll route your case through a licensed pharmacist for review.
          </>
        ) : (
          <>
            <span className="font-medium text-ink-900">{product.name}</span> doesn't
            require a prescription. A quick medical questionnaire keeps things safe.
          </>
        )}
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {options.map(({ id, title, desc, I }) => {
          const selected = c.hasPrescription === id;
          return (
            <button
              key={String(id)}
              onClick={() => {
                c.resetProductBoundFields();
                c.set({ hasPrescription: id });
              }}
              className={cn(
                "text-left rounded-3xl border p-6 transition-all duration-300",
                selected
                  ? "border-ink-900 shadow-lift bg-white"
                  : "border-ink-200 hover:border-ink-400",
              )}
            >
              <I size={24} className={selected ? "text-brand-redDeep" : "text-ink-400"} />
              <h4 className="mt-4">{title}</h4>
              <p className="mt-1 text-sm text-ink-500">{desc}</p>
              {id === false && rxRequired && (
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-brand-coral">
                  <AlertTriangle size={12} /> Order held for pharmacist review
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stage3Upload() {
  const c = useCheckout();
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  async function onFile(f?: File | null) {
    if (!f) return;
    if (f.size > 15 * 1024 * 1024) {
      toast.error("File is too large. Please keep it under 15 MB.");
      return;
    }
    setUploading(true);
    setProgress(0);
    try {
      const uploadUrl = await generateUploadUrl();
      // Use XHR so we can show real upload progress.
      const storageId: string = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", uploadUrl, true);
        xhr.setRequestHeader("Content-Type", f.type || "application/octet-stream");
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const json = JSON.parse(xhr.responseText);
              resolve(json.storageId);
            } catch (e) {
              reject(new Error("Upload succeeded but response was not JSON."));
            }
          } else {
            reject(new Error(`Upload failed (HTTP ${xhr.status}).`));
          }
        };
        xhr.onerror = () => reject(new Error("Network error during upload."));
        xhr.send(f);
      });

      // Resolve a permanent public URL for the stored file. We hit Convex's
      // HTTP storage endpoint directly so we don't need to plumb a query call
      // through here. The site URL is exposed via `VITE_CONVEX_SITE_URL`.
      const siteUrl =
        (import.meta.env.VITE_CONVEX_SITE_URL as string | undefined) ??
        ((import.meta.env.VITE_CONVEX_URL as string | undefined)?.replace(
          ".convex.cloud",
          ".convex.site",
        ));
      const fileUrl = siteUrl
        ? `${siteUrl}/api/storage/${storageId}`
        : storageId; // fallback — admin can still resolve via Convex dashboard

      c.set({
        prescriptionUrl: fileUrl,
        prescriptionFileName: f.name,
        prescriptionMime: f.type || undefined,
      });
      toast.success("Prescription uploaded.");
    } catch (err: any) {
      toast.error(err?.message ?? "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }

  return (
    <div>
      <h2 className="font-display">Upload prescription.</h2>
      <p className="mt-2 text-ink-500">Image or PDF. Visible name, dosage, and date.</p>

      {!c.prescriptionUrl && (
        <label className="mt-8 block rounded-3xl border-2 border-dashed border-ink-200 p-10 text-center cursor-pointer hover:border-ink-900 transition">
          <Upload className="mx-auto text-ink-400" />
          <div className="mt-3 font-medium text-ink-900">
            {uploading ? `Uploading… ${progress}%` : "Click to upload, or drag & drop"}
          </div>
          <div className="text-xs text-ink-500 mt-1">PNG, JPG, PDF up to 15MB</div>
          {uploading && (
            <div className="mt-4 mx-auto h-1.5 w-2/3 rounded-full bg-ink-100 overflow-hidden">
              <div className="h-full bg-brand-redDeep transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}
          <input
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            disabled={uploading}
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </label>
      )}

      {c.prescriptionUrl && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-ink-200 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <FileCheck className="text-brand-redDeep shrink-0" />
            <div className="min-w-0">
              <div className="font-medium text-ink-900 truncate">
                {c.prescriptionFileName || "Prescription file"}
              </div>
              <a
                href={c.prescriptionUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-ink-500 hover:underline truncate block"
              >
                View uploaded file
              </a>
            </div>
          </div>
          <button
            onClick={() =>
              c.set({
                prescriptionUrl: undefined,
                prescriptionFileName: undefined,
                prescriptionMime: undefined,
              })
            }
            className="text-sm text-ink-500 hover:text-ink-900 underline"
          >
            Replace
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Field label="Prescribing doctor (optional)">
          <input className="input" value={c.prescriptionDoctor ?? ""} onChange={(e) => c.set({ prescriptionDoctor: e.target.value })} />
        </Field>
        <Field label="Prescription date (optional)">
          <input type="date" className="input" value={c.prescriptionDate ?? ""} onChange={(e) => c.set({ prescriptionDate: e.target.value })} />
        </Field>
      </div>

      <WeightLossSection />
    </div>
  );
}

/**
 * Weight-management questionnaire shown on every Stage-3 path (both the
 * prescription-upload and the no-prescription medical paths). The pharmacist
 * needs current weight / goal weight / context regardless of whether the
 * customer brought their own Rx, so this section is universal.
 */
function WeightLossSection() {
  const c = useCheckout();
  const m = c.medical ?? {};
  return (
    <div className="mt-10 rounded-3xl border border-ink-100 bg-ink-50/40 p-6">
      <div className="flex items-center gap-2">
        <span className="chip-red">Weight management</span>
        <span className="text-xs text-ink-500">
          Helps your pharmacist tailor dosage and goals.
        </span>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Field label="Current weight" required>
          <input
            className="input"
            value={m.currentWeight ?? ""}
            onChange={(e) => c.setMedical({ currentWeight: e.target.value })}
            placeholder="e.g. 210 lb or 95 kg"
          />
        </Field>
        <Field label="Target / goal weight" required>
          <input
            className="input"
            value={m.targetWeight ?? ""}
            onChange={(e) => c.setMedical({ targetWeight: e.target.value })}
            placeholder="e.g. 175 lb or 80 kg"
          />
        </Field>
        <Field label="Height">
          <input
            className="input"
            value={m.heightCmOrFt ?? ""}
            onChange={(e) => c.setMedical({ heightCmOrFt: e.target.value })}
            placeholder="e.g. 5'10&quot; or 178 cm"
          />
        </Field>
        <Field label="How often do you exercise?">
          <select
            className="input"
            value={m.exerciseFrequency ?? ""}
            onChange={(e) => c.setMedical({ exerciseFrequency: e.target.value })}
          >
            <option value="">Select…</option>
            <option>Rarely / never</option>
            <option>1–2 times per week</option>
            <option>3–4 times per week</option>
            <option>5+ times per week</option>
          </select>
        </Field>
        <Field label="Previous weight-loss attempts">
          <textarea
            className="input min-h-20"
            value={m.previousWeightLossAttempts ?? ""}
            onChange={(e) => c.setMedical({ previousWeightLossAttempts: e.target.value })}
            placeholder="Diets, programs, surgeries, other GLP-1s…"
          />
        </Field>
        <Field label="Dietary restrictions">
          <textarea
            className="input min-h-20"
            value={m.dietaryRestrictions ?? ""}
            onChange={(e) => c.setMedical({ dietaryRestrictions: e.target.value })}
            placeholder="Vegetarian, gluten-free, allergies, etc."
          />
        </Field>
      </div>
      <Field label="Your goals (optional)">
        <textarea
          className="input min-h-24"
          value={m.weightGoalNotes ?? ""}
          onChange={(e) => c.setMedical({ weightGoalNotes: e.target.value })}
          placeholder="Any specific goals, milestones, or context for your pharmacist…"
        />
      </Field>
    </div>
  );
}

function Stage3Medical({ product }: { product: any }) {
  const c = useCheckout();
  const m = c.medical ?? {};
  const risky = riskyFor(product?.type);
  const conditions = conditionsFor(product?.type);
  const flagged = (m.existingConditions ?? []).some((x) => risky.includes(x));
  return (
    <div>
      <h2 className="font-display">Medical questionnaire.</h2>
      <p className="mt-2 text-ink-500">
        {product?.type === "injectable"
          ? "Reviewed by a licensed pharmacist before your order ships. Injectable medications need extra screening."
          : "Reviewed by a licensed pharmacist before your order ships."}
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Field label="What condition are you treating?" required>
          <input className="input" value={m.condition ?? ""} onChange={(e) => c.setMedical({ condition: e.target.value })} />
        </Field>
        <Field label="How long have you had it?" required>
          <input className="input" value={m.conditionDuration ?? ""} onChange={(e) => c.setMedical({ conditionDuration: e.target.value })} placeholder="e.g. 2 years" />
        </Field>
        <Field label="Have you used this medication before?">
          <div className="flex gap-2 mt-1">
            {[{ v: true, l: "Yes" }, { v: false, l: "No" }].map((o) => (
              <button
                key={o.l}
                type="button"
                onClick={() => c.setMedical({ usedBefore: o.v })}
                className={cn("px-4 py-2 rounded-full border text-sm",
                  m.usedBefore === o.v ? "bg-ink-900 text-white border-ink-900" : "border-ink-200 hover:border-ink-900")}
              >
                {o.l}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Pregnancy / breastfeeding">
          <select className="input" value={m.pregnancyStatus ?? ""} onChange={(e) => c.setMedical({ pregnancyStatus: e.target.value })}>
            <option value="">Not applicable / prefer not to say</option>
            <option>Not pregnant / not breastfeeding</option>
            <option>Pregnant</option>
            <option>Breastfeeding</option>
            <option>Trying to conceive</option>
          </select>
        </Field>
      </div>

      <div className="mt-8">
        <div className="label">Existing conditions (check all that apply)</div>
        <div className="flex flex-wrap gap-2">
          {conditions.map((k) => {
            const on = (m.existingConditions ?? []).includes(k);
            const isRisky = risky.includes(k);
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  const cur = new Set(m.existingConditions ?? []);
                  on ? cur.delete(k) : cur.add(k);
                  c.setMedical({ existingConditions: [...cur] });
                }}
                className={cn(
                  "px-3 py-1.5 rounded-full border text-sm transition",
                  on ? "bg-ink-900 text-white border-ink-900" : "border-ink-200 hover:border-ink-900",
                  isRisky && on && "bg-brand-coral border-brand-coral",
                )}
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Field label="Current medications">
          <textarea className="input min-h-24" value={m.currentMedications ?? ""} onChange={(e) => c.setMedical({ currentMedications: e.target.value })} />
        </Field>
        <Field label="Allergies">
          <textarea className="input min-h-24" value={m.allergies ?? ""} onChange={(e) => c.setMedical({ allergies: e.target.value })} />
        </Field>
      </div>

      <WeightLossSection />

      {flagged && (
        <div className="mt-6 rounded-2xl border border-brand-coral/40 bg-brand-coral/10 p-4 flex gap-3">
          <AlertTriangle className="text-brand-coral shrink-0" />
          <p className="text-sm text-ink-900">
            Some of your answers require additional pharmacist review. Your order will be placed
            in <strong>awaiting review</strong> status.
          </p>
        </div>
      )}
    </div>
  );
}

function Stage4Safety() {
  const c = useCheckout();
  const items = [
    { k: "confirmedInfoAccurate", label: "I confirm all information provided is accurate." },
    { k: "confirmedRisks", label: "I understand the dosage instructions, risks, and common side effects." },
  ] as const;
  return (
    <div>
      <h2 className="font-display">Safety confirmation.</h2>
      <p className="mt-2 text-ink-500">Please confirm before we proceed.</p>
      <div className="mt-8 space-y-3">
        {items.map((it) => (
          <label key={it.k} className="flex items-start gap-3 rounded-2xl border border-ink-200 p-4 cursor-pointer hover:border-ink-900 transition">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 accent-brand-redDeep"
              checked={(c as any)[it.k]}
              onChange={(e) => c.set({ [it.k]: e.target.checked } as any)}
            />
            <span className="text-ink-900">{it.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function Stage5Delivery() {
  const c = useCheckout();
  return (
    <div>
      <h2 className="font-display">Where should we deliver?</h2>
      <div className="mt-8 grid gap-5">
        <Field label="Address" required>
          <input className="input" value={c.address} onChange={(e) => c.set({ address: e.target.value })} />
        </Field>
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="City" required>
            <input className="input" value={c.city} onChange={(e) => c.set({ city: e.target.value })} />
          </Field>
          <Field label="Region / State">
            <input className="input" value={c.region} onChange={(e) => c.set({ region: e.target.value })} />
          </Field>
          <Field label="Postal code">
            <input className="input" value={c.postalCode} onChange={(e) => c.set({ postalCode: e.target.value })} />
          </Field>
        </div>
        <Field label="Delivery instructions (optional)">
          <textarea className="input min-h-20" value={c.deliveryInstructions} onChange={(e) => c.set({ deliveryInstructions: e.target.value })} />
        </Field>
      </div>
    </div>
  );
}

function Stage6Review({ product, onEdit }: { product: any; onEdit: (step: number) => void }) {
  const c = useCheckout();
  const selected = product.dosages.find((d: any) => d._id === c.dosageId);
  return (
    <div>
      <h2 className="font-display">Review & confirm.</h2>
      <p className="mt-2 text-ink-500">Review your order before placing it.</p>

      <div className="mt-8 grid gap-4">
        <ReviewRow title="Medication" step={0} onEdit={() => onEdit(1)}>
          <div>{product.name} · {selected?.label}</div>
          <div className="text-ink-500 text-sm">{c.purchaseType === "subscription" ? "Subscription" : "One-time"} · {formatPrice(c.unitPriceCents ?? 0)}</div>
        </ReviewRow>
        <ReviewRow title="Contact" onEdit={() => onEdit(1)}>
          <div>{c.fullName}</div>
          <div className="text-ink-500 text-sm">DOB {c.dob} · <strong className="text-ink-900">{c.phone}</strong>{c.email ? ` · ${c.email}` : ""}</div>
        </ReviewRow>
        <ReviewRow title="Prescription" onEdit={() => onEdit(2)}>
          {c.hasPrescription ? (
            <div className="inline-flex items-center gap-2 text-brand-redDeep">
              <FileCheck size={16} /> Uploaded
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 text-brand-coral">
              <FileWarning size={16} /> No prescription — requires pharmacist review
            </div>
          )}
        </ReviewRow>
        <ReviewRow title="Delivery" onEdit={() => onEdit(5)}>
          <div>{c.address}</div>
          <div className="text-ink-500 text-sm">{c.city}{c.region ? `, ${c.region}` : ""} {c.postalCode}</div>
        </ReviewRow>
      </div>

      <label className="mt-8 flex items-start gap-3 rounded-2xl border border-ink-200 p-4 cursor-pointer hover:border-ink-900 transition">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 accent-brand-redDeep"
          checked={c.confirmedCompliance}
          onChange={(e) => c.set({ confirmedCompliance: e.target.checked })}
        />
        <span className="text-ink-900">I confirm this order complies with my local regulations and I have provided accurate information.</span>
      </label>
    </div>
  );
}

function ReviewRow({ title, children, onEdit }: { title: string; step?: number; children: React.ReactNode; onEdit: () => void }) {
  return (
    <div className="rounded-2xl border border-ink-100 p-4 flex items-start gap-4">
      <div className="flex-1">
        <div className="text-xs uppercase tracking-wider text-ink-500">{title}</div>
        <div className="mt-1 text-ink-900">{children}</div>
      </div>
      <button onClick={onEdit} className="text-sm text-ink-500 hover:text-ink-900 inline-flex items-center gap-1">
        <Edit2 size={12} /> Edit
      </button>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}{required && <span className="text-brand-coral"> *</span>}</span>
      {children}
    </label>
  );
}
