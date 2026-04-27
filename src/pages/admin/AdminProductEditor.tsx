import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowLeft, Plus, Trash2, Save, GripVertical, Eye, EyeOff,
  CircleCheck, CircleAlert, Image as ImageIcon, ChevronDown, ChevronUp,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import {
  PRODUCT_TYPES, DOSAGE_FORMS, CYCLE_OPTIONS, CTA_STYLES, HERO_IMAGE_POSITIONS,
  BRAND_PALETTE, ACCENT_PALETTE, dollarsToCents, centsToDollars,
  type CtaStyle,
} from "@/lib/catalog";

// --------------------- Types ---------------------

type HeroCta = { label: string; href: string; style: CtaStyle };
type Highlight = {
  _uid: string;
  question: string;
  answer: string;
  calloutTitle: string;
  calloutBody: string;
  defaultOpen: boolean;
};
type DosageForm = {
  _uid: string;
  _id?: string;
  label: string;
  strength: string;
  form: string;
  quantity: string;
  oneTimePriceDollars: string;
  subscriptionPriceDollars: string;
  cycleLabel: string;
  inStock: boolean;
  sortOrder: number;
};

type ProductForm = {
  // identity
  slug: string;
  name: string;
  generic: string;
  type: string;
  shortTagline: string;
  description: string;
  isActive: boolean;
  trademark: boolean;
  // hero
  heroBgColor: string;
  accentColor: string;
  heroBackgroundImage: string;
  heroImagePosition: string;
  heroOverlayOpacity: number;
  heroEyebrow: string;
  heroKicker: string;
  heroHeadline: string;
  heroTagline: string;
  heroTaglineFootnote: string;
  heroCtas: HeroCta[];
  // safety bar
  safetySummaryTitle: string;
  safetySummaryBody: string;
  indicationTitle: string;
  indicationBody: string;
  // highlights + select safety
  highlightsTitle: string;
  highlights: Highlight[];
  selectSafetyTitle: string;
  selectSafetyBody: string;
  // clinical + rules
  howItWorks: string;
  importantSafety: string;
  warnings: string;
  indications: string;      // newline-separated
  sideEffects: string;      // comma or newline separated
  requiresPrescription: boolean;
  allowSubscription: boolean;
  subscriptionSavingsPct: number;
};

const uid = () => Math.random().toString(36).slice(2, 10);

const EMPTY: ProductForm = {
  slug: "", name: "", generic: "", type: "injectable",
  shortTagline: "", description: "", isActive: true, trademark: true,
  heroBgColor: "#4A1620", accentColor: "#FCA5A5",
  heroBackgroundImage: "", heroImagePosition: "right", heroOverlayOpacity: 20,
  heroEyebrow: "", heroKicker: "", heroHeadline: "", heroTagline: "", heroTaglineFootnote: "",
  heroCtas: [],
  safetySummaryTitle: "", safetySummaryBody: "",
  indicationTitle: "INDICATION", indicationBody: "",
  highlightsTitle: "", highlights: [], selectSafetyTitle: "Select Safety Information", selectSafetyBody: "",
  howItWorks: "", importantSafety: "", warnings: "",
  indications: "", sideEffects: "",
  requiresPrescription: true, allowSubscription: true, subscriptionSavingsPct: 15,
};

const EMPTY_DOSAGE = (): DosageForm => ({
  _uid: uid(), label: "", strength: "", form: "prefilled_pen", quantity: "",
  oneTimePriceDollars: "", subscriptionPriceDollars: "", cycleLabel: "Monthly",
  inStock: true, sortOrder: 1,
});

const EMPTY_HIGHLIGHT = (): Highlight => ({
  _uid: uid(), question: "", answer: "", calloutTitle: "", calloutBody: "", defaultOpen: false,
});

// --------------------- Component ---------------------

export default function AdminProductEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id;

  const existing = useQuery(api.products.getById, id ? ({ id: id as any }) : "skip");
  const createProduct = useMutation(api.products.create);
  const updateProduct = useMutation(api.products.update);
  const createDosage = useMutation(api.dosages.create);
  const updateDosage = useMutation(api.dosages.update);
  const removeDosage = useMutation(api.dosages.remove);

  const [form, setForm] = useState<ProductForm>(EMPTY);
  const [dosages, setDosages] = useState<DosageForm[]>([]);
  const [deletedDosageIds, setDeletedDosageIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  useEffect(() => {
    if (existing) {
      setForm({
        slug: existing.slug, name: existing.name, generic: existing.generic ?? "",
        type: existing.type, shortTagline: existing.shortTagline, description: existing.description,
        isActive: existing.isActive, trademark: existing.trademark ?? true,
        heroBgColor: existing.heroBgColor ?? "#4A1620",
        accentColor: existing.accentColor ?? "#FCA5A5",
        heroBackgroundImage: existing.heroBackgroundImage ?? "",
        heroImagePosition: existing.heroImagePosition ?? "right",
        heroOverlayOpacity: existing.heroOverlayOpacity ?? 20,
        heroEyebrow: existing.heroEyebrow ?? "",
        heroKicker: existing.heroKicker ?? "",
        heroHeadline: existing.heroHeadline ?? "",
        heroTagline: existing.heroTagline ?? "",
        heroTaglineFootnote: existing.heroTaglineFootnote ?? "",
        heroCtas: (existing.heroCtas ?? []).map((c: any) => ({ label: c.label, href: c.href, style: c.style as CtaStyle })),
        safetySummaryTitle: existing.safetySummaryTitle ?? "",
        safetySummaryBody: existing.safetySummaryBody ?? "",
        indicationTitle: existing.indicationTitle ?? "INDICATION",
        indicationBody: existing.indicationBody ?? "",
        highlightsTitle: existing.highlightsTitle ?? "",
        highlights: (existing.highlights ?? []).map((h: any) => ({
          _uid: uid(), question: h.question, answer: h.answer,
          calloutTitle: h.calloutTitle ?? "", calloutBody: h.calloutBody ?? "",
          defaultOpen: !!h.defaultOpen,
        })),
        selectSafetyTitle: existing.selectSafetyTitle ?? "Select Safety Information",
        selectSafetyBody: existing.selectSafetyBody ?? "",
        howItWorks: existing.howItWorks ?? "",
        importantSafety: existing.importantSafety ?? "",
        warnings: existing.warnings ?? "",
        indications: (existing.indications ?? []).join("\n"),
        sideEffects: (existing.sideEffects ?? []).join(", "),
        requiresPrescription: existing.requiresPrescription,
        allowSubscription: existing.allowSubscription,
        subscriptionSavingsPct: existing.subscriptionSavingsPct ?? 0,
      });
      setDosages(existing.dosages.map((d: any) => ({
        _uid: uid(), _id: d._id,
        label: d.label, strength: d.strength ?? "", form: d.form ?? "prefilled_pen",
        quantity: d.quantity ?? "",
        oneTimePriceDollars: centsToDollars(d.oneTimePrice),
        subscriptionPriceDollars: centsToDollars(d.subscriptionPrice),
        cycleLabel: d.cycleLabel ?? "Monthly",
        inStock: d.inStock, sortOrder: d.sortOrder,
      })));
    }
  }, [existing]);

  // slug helper — auto-suggest from name when creating new
  useEffect(() => {
    if (isNew && form.name && !form.slug) {
      setForm((f) => ({ ...f, slug: f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") }));
    }
  }, [form.name, isNew]); // eslint-disable-line

  function up<K extends keyof ProductForm>(k: K, v: ProductForm[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  // ---- CTAs ----
  const addCta = () =>
    up("heroCtas", [...form.heroCtas, { label: "", href: "#", style: (form.heroCtas.length === 0 ? "primary" : "secondary") as CtaStyle }]);
  const delCta = (i: number) => up("heroCtas", form.heroCtas.filter((_, idx) => idx !== i));
  const upCta = (i: number, patch: Partial<HeroCta>) =>
    up("heroCtas", form.heroCtas.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));

  // ---- Highlights ----
  const addHighlight = () => up("highlights", [...form.highlights, EMPTY_HIGHLIGHT()]);
  const delHighlight = (i: number) => up("highlights", form.highlights.filter((_, idx) => idx !== i));
  const upHighlight = (i: number, patch: Partial<Highlight>) =>
    up("highlights", form.highlights.map((h, idx) => (idx === i ? { ...h, ...patch } : h)));
  const moveHighlight = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= form.highlights.length) return;
    const arr = [...form.highlights];
    [arr[i], arr[j]] = [arr[j], arr[i]];
    up("highlights", arr);
  };

  // ---- Dosages ----
  const addDosage = () => setDosages((arr) => [...arr, { ...EMPTY_DOSAGE(), sortOrder: arr.length + 1 }]);
  const delDosage = (i: number) => setDosages((arr) => {
    const d = arr[i];
    if (d._id) setDeletedDosageIds((ids) => [...ids, d._id!]);
    return arr.filter((_, idx) => idx !== i);
  });
  const upDosage = (i: number, patch: Partial<DosageForm>) =>
    setDosages((arr) => arr.map((d, idx) => (idx === i ? { ...d, ...patch } : d)));

  // ---- Validation ----
  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.slug.trim()) e.slug = "Slug is required";
    else if (!/^[a-z0-9-]+$/.test(form.slug)) e.slug = "Lowercase letters, numbers and hyphens only";
    if (!form.shortTagline.trim()) e.shortTagline = "A short tagline helps on the directory page";
    if (dosages.length === 0) e.dosages = "Add at least one dosage so customers can check out";
    dosages.forEach((d, i) => {
      if (!d.label.trim()) e[`dosage_${i}_label`] = "Label required";
      const n = parseFloat(d.oneTimePriceDollars);
      if (!Number.isFinite(n) || n <= 0) e[`dosage_${i}_price`] = "One-time price required";
    });
    return e;
  }, [form, dosages]);

  const hasErrors = Object.keys(errors).length > 0;

  // ---- Save ----
  async function save() {
    if (hasErrors) {
      toast.error("Please fix the highlighted fields first");
      return;
    }
    setSaving(true);
    try {
      const basePayload: any = {
        slug: form.slug.trim(),
        name: form.name.trim(),
        generic: form.generic.trim() || undefined,
        type: form.type as any,
        shortTagline: form.shortTagline.trim(),
        description: form.description.trim(),
        heroBgColor: form.heroBgColor,
        accentColor: form.accentColor,
        heroBackgroundImage: form.heroBackgroundImage.trim() || undefined,
        heroImagePosition: form.heroImagePosition,
        heroOverlayOpacity: form.heroOverlayOpacity,
        heroEyebrow: form.heroEyebrow.trim() || undefined,
        heroKicker: form.heroKicker.trim() || undefined,
        heroHeadline: form.heroHeadline.trim() || undefined,
        heroTagline: form.heroTagline.trim() || undefined,
        heroTaglineFootnote: form.heroTaglineFootnote.trim() || undefined,
        trademark: form.trademark,
        heroCtas: form.heroCtas.length ? form.heroCtas.filter((c) => c.label.trim()) : undefined,
        safetySummaryTitle: form.safetySummaryTitle.trim() || undefined,
        safetySummaryBody: form.safetySummaryBody.trim() || undefined,
        indicationTitle: form.indicationTitle.trim() || undefined,
        indicationBody: form.indicationBody.trim() || undefined,
        highlightsTitle: form.highlightsTitle.trim() || undefined,
        highlights: form.highlights.length
          ? form.highlights.filter((h) => h.question.trim()).map((h) => ({
              question: h.question.trim(),
              answer: h.answer.trim(),
              calloutTitle: h.calloutTitle.trim() || undefined,
              calloutBody: h.calloutBody.trim() || undefined,
              defaultOpen: h.defaultOpen || undefined,
            }))
          : undefined,
        selectSafetyTitle: form.selectSafetyTitle.trim() || undefined,
        selectSafetyBody: form.selectSafetyBody.trim() || undefined,
        howItWorks: form.howItWorks.trim() || undefined,
        importantSafety: form.importantSafety.trim() || undefined,
        warnings: form.warnings.trim() || undefined,
        indications: form.indications.trim()
          ? form.indications.split("\n").map((s) => s.trim()).filter(Boolean)
          : undefined,
        sideEffects: form.sideEffects.trim()
          ? form.sideEffects.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)
          : undefined,
        requiresPrescription: form.requiresPrescription,
        allowSubscription: form.allowSubscription,
        subscriptionSavingsPct: form.subscriptionSavingsPct || undefined,
        isActive: form.isActive,
      };

      let productId: any = id;
      if (isNew) {
        productId = await createProduct(basePayload);
      } else {
        await updateProduct({ id: id as any, patch: basePayload });
      }

      for (const did of deletedDosageIds) await removeDosage({ id: did as any });
      for (const d of dosages) {
        const payload = {
          label: d.label.trim(),
          strength: d.strength.trim() || undefined,
          form: d.form || undefined,
          quantity: d.quantity.trim() || undefined,
          oneTimePrice: dollarsToCents(d.oneTimePriceDollars),
          subscriptionPrice: form.allowSubscription && d.subscriptionPriceDollars
            ? dollarsToCents(d.subscriptionPriceDollars)
            : undefined,
          cycleLabel: d.cycleLabel || undefined,
          inStock: d.inStock,
          sortOrder: d.sortOrder,
        };
        if (d._id) await updateDosage({ id: d._id as any, patch: payload });
        else await createDosage({ productId: productId as any, ...payload });
      }

      toast.success(isNew ? "Product created" : "Changes saved");
      setDeletedDosageIds([]);
      if (isNew && productId) navigate(`/admin/products/${productId}`, { replace: true });
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      {/* Header bar */}
      <Link to="/admin/products" className="inline-flex items-center gap-1.5 text-ink-500 hover:text-ink-900 text-sm mb-4">
        <ArrowLeft size={14} /> Back to products
      </Link>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="min-w-0">
          <span className="chip">{isNew ? "New medication" : "Editing"}</span>
          <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold truncate">
            {isNew ? "Create medication" : form.name || "Edit medication"}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPreview((v) => !v)}
            className="btn-outline hidden lg:inline-flex"
            title="Toggle preview"
          >
            {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
            {showPreview ? "Hide preview" : "Show preview"}
          </button>
          <button onClick={save} disabled={saving || hasErrors} className="btn-primary">
            <Save size={16} /> {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {/* Error banner */}
      {hasErrors && (
        <div className="mt-4 rounded-2xl border border-brand-coral/30 bg-brand-coral/5 text-brand-coral px-4 py-3 text-sm flex items-center gap-2">
          <CircleAlert size={16} /> Please fix {Object.keys(errors).length} issue{Object.keys(errors).length === 1 ? "" : "s"} before saving.
        </div>
      )}

      <div className={`mt-8 grid gap-6 ${showPreview ? "lg:grid-cols-[1fr_400px]" : ""}`}>
        {/* ---- LEFT COLUMN: FORM ---- */}
        <div className="space-y-6 min-w-0">
          {/* Identity */}
          <Section title="Identity" subtitle="Basics shown in search, cards, and navigation.">
            <Grid>
              <Field label="Name" required error={errors.name}>
                <input className="input" value={form.name} onChange={(e) => up("name", e.target.value)} placeholder="Foundayo" />
              </Field>
              <Field label="URL slug" required error={errors.slug} hint="Used in /medication/… URL">
                <input className="input font-mono" value={form.slug} onChange={(e) => up("slug", e.target.value.toLowerCase())} placeholder="foundayo" />
              </Field>
              <Field label="Generic / compound" hint="Appears in parentheses on the hero">
                <input className="input" value={form.generic} onChange={(e) => up("generic", e.target.value)} placeholder="orforglipron" />
              </Field>
              <Field label="Type" required>
                <Select value={form.type} onChange={(v) => up("type", v)} options={PRODUCT_TYPES as any} />
              </Field>
              <Field label="Short tagline" required error={errors.shortTagline} hint="Shown on homepage cards and as SEO fallback">
                <input className="input" value={form.shortTagline} onChange={(e) => up("shortTagline", e.target.value)} placeholder="Proven to help lose weight and keep it off" />
              </Field>
              <Field label="Trademark (™)" hint="Show the ™ symbol after the name">
                <Toggle value={form.trademark} onChange={(v) => up("trademark", v)} />
              </Field>
            </Grid>
            <Field label="Description" hint="Long-form paragraph for SEO / detail pages">
              <textarea className="input min-h-24" value={form.description} onChange={(e) => up("description", e.target.value)} />
            </Field>
          </Section>

          {/* Hero */}
          <Section title="Hero" subtitle="The big, branded first impression — matches Lilly-style product pages.">
            <Field label="Background photo URL" hint="Full-bleed background behind the navy card. Paste any hosted image URL.">
              <div className="flex gap-2">
                <input className="input flex-1" value={form.heroBackgroundImage} onChange={(e) => up("heroBackgroundImage", e.target.value)} placeholder="https://…" />
              </div>
              {form.heroBackgroundImage ? (
                <div className="mt-2 relative h-28 rounded-xl overflow-hidden border border-ink-100">
                  <img src={form.heroBackgroundImage} alt="" className="w-full h-full object-cover" onError={(e) => ((e.target as HTMLImageElement).style.opacity = "0.2")} />
                </div>
              ) : (
                <div className="mt-2 h-28 rounded-xl border border-dashed border-ink-200 grid place-items-center text-ink-400">
                  <div className="flex flex-col items-center gap-1 text-xs"><ImageIcon size={18} /> No background photo</div>
                </div>
              )}
            </Field>
            <Grid>
              <Field label="Subject position in photo">
                <Select value={form.heroImagePosition} onChange={(v) => up("heroImagePosition", v)} options={HERO_IMAGE_POSITIONS as any} />
              </Field>
              <Field label={`Photo dim / overlay: ${form.heroOverlayOpacity}%`} hint="Higher = darker photo, helps text contrast">
                <input type="range" min={0} max={70} value={form.heroOverlayOpacity} onChange={(e) => up("heroOverlayOpacity", +e.target.value)} className="w-full accent-brand-redDeep" />
              </Field>
            </Grid>
            <Grid>
              <Field label="Navy card color" hint="The overlay card behind the hero text">
                <SwatchPicker value={form.heroBgColor} onChange={(v) => up("heroBgColor", v)} presets={BRAND_PALETTE as any} />
              </Field>
              <Field label="Accent color" hint="Product-name highlight + accents">
                <SwatchPicker value={form.accentColor} onChange={(v) => up("accentColor", v)} presets={ACCENT_PALETTE as any} />
              </Field>
            </Grid>
            <Field label="Eyebrow" hint='Small line above the name, e.g. "For adults with obesity…"'>
              <input className="input" value={form.heroEyebrow} onChange={(e) => up("heroEyebrow", e.target.value)} />
            </Field>
            <Grid>
              <Field label='Kicker' hint='e.g. "Now Approved:" — appears before the name'>
                <input className="input" value={form.heroKicker} onChange={(e) => up("heroKicker", e.target.value)} placeholder="Now Approved:" />
              </Field>
              <Field label="Headline override" hint="Leave blank to use the product name automatically">
                <input className="input" value={form.heroHeadline} onChange={(e) => up("heroHeadline", e.target.value)} />
              </Field>
            </Grid>
            <Field label="Hero tagline" hint='Main pitch line, e.g. "Proven to help lose weight and keep it off*"'>
              <input className="input" value={form.heroTagline} onChange={(e) => up("heroTagline", e.target.value)} />
            </Field>
            <Field label="Tagline footnote" hint="Small italic text below the tagline">
              <input className="input" value={form.heroTaglineFootnote} onChange={(e) => up("heroTaglineFootnote", e.target.value)} placeholder="*Along with a reduced-calorie diet and increased physical activity." />
            </Field>
          </Section>

          {/* CTAs */}
          <Section
            title="Hero CTAs"
            subtitle="Pill buttons shown inside the hero card (max 3 recommended)."
            action={form.heroCtas.length < 4 && <button onClick={addCta} className="btn-outline"><Plus size={14} /> Add CTA</button>}
          >
            {form.heroCtas.length === 0 && <EmptyHint>No CTAs yet — customers won't see action buttons in the hero.</EmptyHint>}
            <div className="space-y-3">
              {form.heroCtas.map((c, i) => (
                <div key={i} className="rounded-2xl border border-ink-100 p-4 grid gap-3 md:grid-cols-[1fr_1fr_180px_40px] items-end bg-ink-50/40">
                  <Field label="Label"><input className="input" value={c.label} onChange={(e) => upCta(i, { label: e.target.value })} placeholder="Foundayo Results" /></Field>
                  <Field label="Link (href or #section)"><input className="input font-mono text-sm" value={c.href} onChange={(e) => upCta(i, { href: e.target.value })} placeholder="#results" /></Field>
                  <Field label="Style"><Select value={c.style} onChange={(v) => upCta(i, { style: v as CtaStyle })} options={CTA_STYLES as any} /></Field>
                  <button onClick={() => delCta(i)} className="h-10 w-10 grid place-items-center text-brand-coral hover:bg-brand-coral/10 rounded-xl"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          </Section>

          {/* Safety + Indication bar */}
          <Section title="Safety Summary & Indication bar" subtitle="Persistent disclosure bar shown at the bottom of every product page (the white strip in the Lilly reference).">
            <Field label="Safety summary title" hint='e.g. "SAFETY SUMMARY WITH WARNINGS FOR FOUNDAYO™ (orforglipron)"'>
              <input className="input" value={form.safetySummaryTitle} onChange={(e) => up("safetySummaryTitle", e.target.value)} />
            </Field>
            <Field label="Safety summary body" hint="Plain text, line breaks preserved. Use leading bullets (•) for lists.">
              <textarea className="input min-h-28" value={form.safetySummaryBody} onChange={(e) => up("safetySummaryBody", e.target.value)} />
            </Field>
            <Grid>
              <Field label="Indication title"><input className="input" value={form.indicationTitle} onChange={(e) => up("indicationTitle", e.target.value)} /></Field>
            </Grid>
            <Field label="Indication body">
              <textarea className="input min-h-28" value={form.indicationBody} onChange={(e) => up("indicationBody", e.target.value)} />
            </Field>
          </Section>

          {/* Highlights accordion */}
          <Section
            title="Highlights (FAQ accordion)"
            subtitle='e.g. "What is Foundayo?", "What are the results?", etc.'
            action={<button onClick={addHighlight} className="btn-outline"><Plus size={14} /> Add item</button>}
          >
            <Field label="Section title"><input className="input" value={form.highlightsTitle} onChange={(e) => up("highlightsTitle", e.target.value)} placeholder="Highlights about Foundayo" /></Field>
            {form.highlights.length === 0 && <EmptyHint>No highlights yet. Add a question + answer to build the accordion.</EmptyHint>}
            <div className="space-y-3">
              {form.highlights.map((h, i) => (
                <div key={h._uid} className="rounded-2xl border border-ink-100 p-4 bg-ink-50/40">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-ink-500">
                      <GripVertical size={14} />
                      <span className="text-xs uppercase tracking-wider">Item {i + 1}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => moveHighlight(i, -1)} disabled={i === 0} className="p-1.5 rounded-lg hover:bg-ink-100 disabled:opacity-30"><ChevronUp size={14} /></button>
                      <button onClick={() => moveHighlight(i, 1)} disabled={i === form.highlights.length - 1} className="p-1.5 rounded-lg hover:bg-ink-100 disabled:opacity-30"><ChevronDown size={14} /></button>
                      <button onClick={() => delHighlight(i)} className="p-1.5 rounded-lg text-brand-coral hover:bg-brand-coral/10"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <Field label="Question"><input className="input" value={h.question} onChange={(e) => upHighlight(i, { question: e.target.value })} placeholder="What is Foundayo?" /></Field>
                  <Field label="Answer" hint="Use blank lines for paragraph breaks">
                    <textarea className="input min-h-24" value={h.answer} onChange={(e) => upHighlight(i, { answer: e.target.value })} />
                  </Field>
                  <div className="mt-3 rounded-xl border border-dashed border-ink-200 p-3">
                    <div className="text-xs uppercase tracking-wider text-ink-500 mb-2">Optional bold callout inside the answer</div>
                    <Grid>
                      <Field label="Callout title"><input className="input" value={h.calloutTitle} onChange={(e) => upHighlight(i, { calloutTitle: e.target.value })} placeholder="Select Safety Information" /></Field>
                      <Field label="Default open?"><Toggle value={h.defaultOpen} onChange={(v) => upHighlight(i, { defaultOpen: v })} /></Field>
                    </Grid>
                    <Field label="Callout body"><textarea className="input min-h-20" value={h.calloutBody} onChange={(e) => upHighlight(i, { calloutBody: e.target.value })} /></Field>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Select Safety (standalone) */}
          <Section title="Select Safety Information block" subtitle="Bold warning block shown below the highlights.">
            <Field label="Title"><input className="input" value={form.selectSafetyTitle} onChange={(e) => up("selectSafetyTitle", e.target.value)} /></Field>
            <Field label="Body"><textarea className="input min-h-28" value={form.selectSafetyBody} onChange={(e) => up("selectSafetyBody", e.target.value)} /></Field>
          </Section>

          {/* Clinical */}
          <Section title="Clinical details" subtitle="Used in side panels and the checkout safety confirmations.">
            <Field label="How it works"><textarea className="input min-h-20" value={form.howItWorks} onChange={(e) => up("howItWorks", e.target.value)} /></Field>
            <Field label="Indications (one per line)"><textarea className="input min-h-20" value={form.indications} onChange={(e) => up("indications", e.target.value)} /></Field>
            <Field label="Common side effects (comma separated)"><textarea className="input min-h-16" value={form.sideEffects} onChange={(e) => up("sideEffects", e.target.value)} /></Field>
            <Field label="Important safety"><textarea className="input min-h-20" value={form.importantSafety} onChange={(e) => up("importantSafety", e.target.value)} /></Field>
            <Field label="Boxed warning"><textarea className="input min-h-16" value={form.warnings} onChange={(e) => up("warnings", e.target.value)} /></Field>
          </Section>

          {/* Dosages */}
          <Section
            title="Dosages & Pricing"
            subtitle="Each dosage becomes a selectable option at checkout. Prices are in dollars."
            action={<button onClick={addDosage} className="btn-outline"><Plus size={14} /> Add dosage</button>}
          >
            {errors.dosages && <div className="mb-3 text-sm text-brand-coral flex items-center gap-2"><CircleAlert size={14} /> {errors.dosages}</div>}
            <div className="space-y-4">
              {dosages.map((d, i) => (
                <div key={d._uid} className="rounded-2xl border border-ink-100 p-4 bg-ink-50/40">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-xs uppercase tracking-wider text-ink-500">Dosage #{i + 1}</div>
                    <button onClick={() => delDosage(i)} className="text-brand-coral hover:bg-brand-coral/10 rounded-lg p-1.5"><Trash2 size={14} /></button>
                  </div>
                  <Grid>
                    <Field label="Label" required error={errors[`dosage_${i}_label`]}>
                      <input className="input" value={d.label} onChange={(e) => upDosage(i, { label: e.target.value })} placeholder="2.5 mg starter" />
                    </Field>
                    <Field label="Strength"><input className="input" value={d.strength} onChange={(e) => upDosage(i, { strength: e.target.value })} placeholder="2.5 mg" /></Field>
                    <Field label="Form">
                      <Select value={d.form} onChange={(v) => upDosage(i, { form: v })} options={DOSAGE_FORMS as any} />
                    </Field>
                    <Field label="Quantity"><input className="input" value={d.quantity} onChange={(e) => upDosage(i, { quantity: e.target.value })} placeholder="4 pens / 1 month" /></Field>
                    <Field label="One-time price ($)" required error={errors[`dosage_${i}_price`]}>
                      <PriceInput value={d.oneTimePriceDollars} onChange={(v) => upDosage(i, { oneTimePriceDollars: v })} />
                    </Field>
                    {form.allowSubscription && (
                      <Field label="Subscription price ($)" hint="Leave blank to disable subscription for this dosage">
                        <PriceInput value={d.subscriptionPriceDollars} onChange={(v) => upDosage(i, { subscriptionPriceDollars: v })} />
                      </Field>
                    )}
                    <Field label="Cycle">
                      <Select value={d.cycleLabel} onChange={(v) => upDosage(i, { cycleLabel: v })} options={CYCLE_OPTIONS as any} />
                    </Field>
                    <Field label="Sort order">
                      <input type="number" className="input" value={d.sortOrder} onChange={(e) => upDosage(i, { sortOrder: +e.target.value })} />
                    </Field>
                  </Grid>
                  <div className="mt-3 flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                      <Toggle value={d.inStock} onChange={(v) => upDosage(i, { inStock: v })} /> In stock
                    </label>
                    <div className="text-xs text-ink-500">
                      Preview: <strong>${d.oneTimePriceDollars || "0.00"}</strong>
                      {form.allowSubscription && d.subscriptionPriceDollars && <> · sub <strong>${d.subscriptionPriceDollars}</strong></>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Rules */}
          <Section title="Rules" subtitle="Governs the public page and checkout behavior.">
            <div className="grid gap-3 md:grid-cols-2">
              <ToggleRow label="Active (visible on site)" value={form.isActive} onChange={(v) => up("isActive", v)} />
              <ToggleRow label="Requires prescription" value={form.requiresPrescription} onChange={(v) => up("requiresPrescription", v)} />
              <ToggleRow label="Allow subscription" value={form.allowSubscription} onChange={(v) => up("allowSubscription", v)} />
              {form.allowSubscription && (
                <Field label="Subscription savings % (display only)">
                  <input type="number" min={0} max={90} className="input" value={form.subscriptionSavingsPct} onChange={(e) => up("subscriptionSavingsPct", +e.target.value)} />
                </Field>
              )}
            </div>
          </Section>

          <div className="flex items-center justify-end gap-2 pb-16">
            <button onClick={save} disabled={saving || hasErrors} className="btn-primary">
              <Save size={16} /> {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>

        {/* ---- RIGHT COLUMN: LIVE PREVIEW ---- */}
        {showPreview && (
          <aside className="hidden lg:block">
            <div className="sticky top-6 space-y-4">
              <div className="text-xs uppercase tracking-wider text-ink-500 flex items-center gap-2">
                <Eye size={12} /> Live hero preview
              </div>
              <HeroPreview form={form} />
              <div className="text-xs text-ink-500">
                <CircleCheck size={12} className="inline text-brand-redDeep mr-1" /> Updates as you type.
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

// --------------------- UI primitives ---------------------

function Section({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="card p-6">
      <header className="flex items-start justify-between gap-3 mb-5 flex-wrap">
        <div>
          <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
          {subtitle && <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2">{children}</div>;
}

function Field({ label, children, hint, error, required }: { label: string; children: React.ReactNode; hint?: string; error?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="label flex items-center gap-1">
        {label}
        {required && <span className="text-brand-coral">*</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1 text-xs text-brand-coral flex items-center gap-1"><CircleAlert size={12} /> {error}</span>
      ) : hint ? (
        <span className="mt-1 text-xs text-ink-500 block">{hint}</span>
      ) : null}
    </label>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: ReadonlyArray<{ value: string; label: string }> }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input appearance-none pr-10 cursor-pointer"
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" />
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className={"relative w-11 h-6 rounded-full transition shrink-0 " + (value ? "bg-brand-redDeep" : "bg-ink-200")}
    >
      <span className={"absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all " + (value ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between py-2 cursor-pointer rounded-xl border border-ink-100 bg-ink-50/40 px-4">
      <span className="text-sm text-ink-700">{label}</span>
      <Toggle value={value} onChange={onChange} />
    </label>
  );
}

function SwatchPicker({ value, onChange, presets }: { value: string; onChange: (v: string) => void; presets: ReadonlyArray<{ name: string; value: string }> }) {
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => onChange(p.value)}
            className={"h-8 w-8 rounded-full border-2 transition " + (value.toLowerCase() === p.value.toLowerCase() ? "border-ink-900 scale-110" : "border-white hover:border-ink-300")}
            style={{ background: p.value }}
            title={`${p.name} (${p.value})`}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 rounded-lg border border-ink-200 cursor-pointer" />
        <input className="input flex-1 font-mono text-sm" value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </div>
  );
}

function PriceInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">$</span>
      <input
        type="number"
        step="0.01"
        min="0"
        className="input pl-7"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="349.00"
      />
    </div>
  );
}

function EmptyHint({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-ink-500 bg-ink-50 rounded-xl p-4 text-center">{children}</p>;
}

// --------------------- Live Hero Preview ---------------------

function HeroPreview({ form }: { form: ProductForm }) {
  const headline = form.heroHeadline || form.name || "Product name";
  return (
    <div
      className="relative rounded-3xl overflow-hidden aspect-[4/5] shadow-soft-xl"
      style={{
        backgroundImage: form.heroBackgroundImage ? `url(${form.heroBackgroundImage})` : "linear-gradient(135deg, #e5e7eb, #f3f4f6)",
        backgroundSize: "cover",
        backgroundPosition: form.heroImagePosition === "left" ? "left center" : form.heroImagePosition === "center" ? "center" : "right center",
      }}
    >
      <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${form.heroOverlayOpacity / 100})` }} />
      <div className="absolute left-4 top-4 right-4 rounded-2xl p-5 text-white" style={{ background: form.heroBgColor }}>
        {form.heroEyebrow && (
          <p className="text-[11px] leading-relaxed font-medium mb-3 opacity-95">{form.heroEyebrow}</p>
        )}
        {form.heroKicker && (
          <p className="font-display text-lg leading-tight">{form.heroKicker}</p>
        )}
        <h2 className="font-display leading-[1.05] text-[28px] font-bold" style={{ color: form.accentColor }}>
          {headline}{form.trademark && <sup className="text-sm align-top">™</sup>}
        </h2>
        {form.generic && <div className="text-sm mt-1 opacity-85">({form.generic})</div>}
        {form.heroTagline && <p className="mt-3 text-sm font-medium">{form.heroTagline}</p>}
        {form.heroTaglineFootnote && <p className="mt-1 text-[11px] opacity-75">{form.heroTaglineFootnote}</p>}
        {form.heroCtas.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {form.heroCtas.slice(0, 3).map((c, i) => (
              <span
                key={i}
                className={
                  "rounded-full px-3 py-1.5 text-[11px] font-medium " +
                  (c.style === "primary"
                    ? "bg-white text-ink-900"
                    : c.style === "accent"
                    ? "text-ink-900"
                    : c.style === "ghost"
                    ? "text-white/90 underline"
                    : "border border-white/40 text-white")
                }
                style={c.style === "accent" ? { background: form.accentColor } : undefined}
              >
                {c.label || "Button"} →
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
