import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, Plus, Trash2, ArrowUp, ArrowDown, Save, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import {
  BRAND_PALETTE,
  ACCENT_PALETTE,
  HERO_IMAGE_POSITIONS,
  CTA_STYLES,
  PAGE_SECTION_KINDS,
  FEATURE_ICONS,
  RESERVED_PAGE_KEYS,
} from "@/lib/catalog";

type Cta = { label: string; href: string; style: string };
type FeatureItem = { title: string; body?: string; icon?: string };
type Section = {
  kind: string;
  eyebrow?: string;
  title?: string;
  body?: string;
  image?: string;
  images?: string[];
  items?: FeatureItem[];
  ctaLabel?: string;
  ctaHref?: string;
};

type PageForm = {
  key: string;
  title: string;
  isPublished: boolean;
  heroImage?: string;
  heroImagePosition?: string;
  heroOverlayOpacity?: number;
  heroBgColor?: string;
  heroAccentColor?: string;
  heroEyebrow?: string;
  heroKicker?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  heroFootnote?: string;
  heroCtas?: Cta[];
  sections?: Section[];
  metaTitle?: string;
  metaDescription?: string;
};

const EMPTY: PageForm = {
  key: "",
  title: "",
  isPublished: true,
  heroImagePosition: "right",
  heroOverlayOpacity: 30,
  heroBgColor: "#4A1620",
  heroAccentColor: "#FCA5A5",
  heroCtas: [],
  sections: [],
};

export default function AdminPageEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const existing = useQuery(api.pages.getById, isNew ? "skip" : { id: id as any });
  const createPage = useMutation(api.pages.create);
  const updatePage = useMutation(api.pages.update);

  const [form, setForm] = useState<PageForm>(EMPTY);
  const [saving, setSaving] = useState(false);

  // Hydrate when editing
  useEffect(() => {
    if (existing) {
      setForm({
        key: existing.key,
        title: existing.title,
        isPublished: existing.isPublished,
        heroImage: existing.heroImage,
        heroImagePosition: existing.heroImagePosition ?? "right",
        heroOverlayOpacity: existing.heroOverlayOpacity ?? 30,
        heroBgColor: existing.heroBgColor ?? "#4A1620",
        heroAccentColor: existing.heroAccentColor ?? "#FCA5A5",
        heroEyebrow: existing.heroEyebrow,
        heroKicker: existing.heroKicker,
        heroHeadline: existing.heroHeadline,
        heroSubheadline: existing.heroSubheadline,
        heroFootnote: existing.heroFootnote,
        heroCtas: (existing.heroCtas ?? []) as Cta[],
        sections: (existing.sections ?? []) as Section[],
        metaTitle: existing.metaTitle,
        metaDescription: existing.metaDescription,
      });
    }
  }, [existing]);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required.";
    if (!form.key.trim()) e.key = "Key is required.";
    else if (!/^[a-z0-9-]+$/.test(form.key)) e.key = "Use lowercase letters, numbers, and dashes only.";
    return e;
  }, [form]);

  const hasErrors = Object.keys(errors).length > 0;

  function patch<K extends keyof PageForm>(key: K, value: PageForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function suggestKeyFromTitle(t: string) {
    if (isNew && !form.key) {
      patch("key", t.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
    }
  }

  async function onSave() {
    if (hasErrors) {
      toast.error("Fix the highlighted errors first.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        // Ensure arrays are present (optional in schema but easier)
        heroCtas: form.heroCtas && form.heroCtas.length ? form.heroCtas : undefined,
        sections: form.sections && form.sections.length ? form.sections : undefined,
      };
      if (isNew) {
        const newId = await createPage(payload as any);
        toast.success("Page created");
        navigate(`/admin/pages/${newId}`);
      } else {
        await updatePage({ id: id as any, ...(payload as any) });
        toast.success("Saved");
      }
    } catch (err: any) {
      toast.error(err.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (!isNew && existing === undefined) {
    return <div className="text-ink-500">Loading…</div>;
  }

  return (
    <div className="max-w-7xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <Link
            to="/admin/pages"
            className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900"
          >
            <ArrowLeft size={14} /> All pages
          </Link>
          <h1 className="font-display text-3xl mt-2">
            {isNew ? "New page." : form.title || "Untitled page"}
          </h1>
          <p className="text-ink-500 mt-1 text-sm">
            Configure the hero image, copy, and content sections. The public
            site reads this content live.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-2 text-sm text-ink-600">
            <input
              type="checkbox"
              className="h-4 w-4 accent-brand-redDeep"
              checked={form.isPublished}
              onChange={(e) => patch("isPublished", e.target.checked)}
            />
            Published
          </label>
          <button
            onClick={onSave}
            disabled={saving || hasErrors}
            className="btn-primary"
          >
            <Save size={16} /> {saving ? "Saving…" : "Save page"}
          </button>
        </div>
      </div>

      {hasErrors && (
        <div className="mb-6 card p-4 border border-brand-coral/40 bg-brand-coral/5 flex items-start gap-3">
          <AlertCircle className="text-brand-coral shrink-0" size={18} />
          <div className="text-sm">
            <div className="font-medium text-ink-900">Fix these before saving</div>
            <ul className="list-disc ml-4 mt-1 text-ink-600">
              {Object.entries(errors).map(([k, v]) => (
                <li key={k}>{v}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_420px] gap-8 items-start">
        <div className="space-y-8">
          {/* Basics */}
          <SectionCard title="Basics" hint="Title is internal; key is the stable URL identifier.">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Title" required error={errors.title}>
                <input
                  className="input"
                  value={form.title}
                  onChange={(e) => {
                    patch("title", e.target.value);
                    suggestKeyFromTitle(e.target.value);
                  }}
                  placeholder="About, Home, Contact, etc."
                />
              </Field>
              <Field
                label="Key"
                required
                error={errors.key}
                hint={
                  (RESERVED_PAGE_KEYS as readonly string[]).includes(form.key)
                    ? `"${form.key}" is a reserved key wired into the public site.`
                    : "Lowercase letters, numbers, and dashes only."
                }
              >
                <input
                  className="input font-mono text-sm"
                  value={form.key}
                  onChange={(e) => patch("key", e.target.value)}
                  placeholder="home"
                  disabled={!isNew && (RESERVED_PAGE_KEYS as readonly string[]).includes(form.key)}
                />
              </Field>
            </div>
          </SectionCard>

          {/* Hero */}
          <SectionCard
            title="Hero band"
            hint="The big photo-and-copy banner at the top of the page."
          >
            <Field label="Hero image URL" hint="Full-bleed photo. Leave empty to use a solid navy.">
              <input
                className="input"
                value={form.heroImage ?? ""}
                onChange={(e) => patch("heroImage", e.target.value)}
                placeholder="https://…"
              />
            </Field>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Image position">
                <select
                  className="input"
                  value={form.heroImagePosition ?? "right"}
                  onChange={(e) => patch("heroImagePosition", e.target.value)}
                >
                  {HERO_IMAGE_POSITIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </Field>
              <Field
                label={`Overlay dim — ${form.heroOverlayOpacity ?? 30}%`}
                hint="Darkens the photo so text stays legible."
              >
                <input
                  type="range"
                  min={0}
                  max={80}
                  value={form.heroOverlayOpacity ?? 30}
                  onChange={(e) => patch("heroOverlayOpacity", Number(e.target.value))}
                  className="w-full"
                />
              </Field>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <SwatchPicker
                label="Overlay / background color"
                palette={BRAND_PALETTE}
                value={form.heroBgColor ?? "#4A1620"}
                onChange={(v) => patch("heroBgColor", v)}
              />
              <SwatchPicker
                label="Accent color"
                palette={ACCENT_PALETTE}
                value={form.heroAccentColor ?? "#FCA5A5"}
                onChange={(v) => patch("heroAccentColor", v)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Eyebrow" hint="Small uppercase label above headline.">
                <input
                  className="input"
                  value={form.heroEyebrow ?? ""}
                  onChange={(e) => patch("heroEyebrow", e.target.value)}
                />
              </Field>
              <Field label="Kicker" hint='Short kicker, e.g. "Now Approved:".'>
                <input
                  className="input"
                  value={form.heroKicker ?? ""}
                  onChange={(e) => patch("heroKicker", e.target.value)}
                />
              </Field>
            </div>

            <Field label="Headline">
              <input
                className="input"
                value={form.heroHeadline ?? ""}
                onChange={(e) => patch("heroHeadline", e.target.value)}
                placeholder="Large display headline"
              />
            </Field>

            <Field label="Subheadline">
              <textarea
                className="input min-h-20"
                value={form.heroSubheadline ?? ""}
                onChange={(e) => patch("heroSubheadline", e.target.value)}
                placeholder="Supporting paragraph under the headline."
              />
            </Field>

            <Field label="Footnote" hint="Small fine print under the subheadline.">
              <input
                className="input"
                value={form.heroFootnote ?? ""}
                onChange={(e) => patch("heroFootnote", e.target.value)}
              />
            </Field>

            <CtaRepeater
              ctas={form.heroCtas ?? []}
              onChange={(v) => patch("heroCtas", v)}
            />
          </SectionCard>

          {/* Sections */}
          <SectionCard
            title="Content sections"
            hint="Stackable blocks rendered in order below the hero."
          >
            <SectionsRepeater
              sections={form.sections ?? []}
              onChange={(v) => patch("sections", v)}
            />
          </SectionCard>

          {/* SEO */}
          <SectionCard title="SEO" hint="Metadata used by search engines and social shares.">
            <Field label="Meta title">
              <input
                className="input"
                value={form.metaTitle ?? ""}
                onChange={(e) => patch("metaTitle", e.target.value)}
              />
            </Field>
            <Field label="Meta description">
              <textarea
                className="input min-h-20"
                value={form.metaDescription ?? ""}
                onChange={(e) => patch("metaDescription", e.target.value)}
              />
            </Field>
          </SectionCard>
        </div>

        {/* Live preview */}
        <aside className="lg:sticky lg:top-6">
          <div className="text-xs uppercase tracking-wider text-ink-500 mb-2">
            Live hero preview
          </div>
          <HeroPreview form={form} />
        </aside>
      </div>
    </div>
  );
}

// --------------------- Subcomponents ---------------------

function SectionCard({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-6">
      <div className="mb-4">
        <div className="font-display text-xl">{title}</div>
        {hint && <div className="text-sm text-ink-500 mt-0.5">{hint}</div>}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="label">
        {label}
        {required && <span className="text-brand-coral"> *</span>}
      </span>
      {children}
      {error && <div className="text-xs text-brand-coral mt-1">{error}</div>}
      {!error && hint && <div className="text-xs text-ink-500 mt-1">{hint}</div>}
    </label>
  );
}

function SwatchPicker({
  label,
  palette,
  value,
  onChange,
}: {
  label: string;
  palette: readonly { name: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="flex flex-wrap gap-2">
        {palette.map((p) => (
          <button
            key={p.value}
            type="button"
            title={p.name}
            onClick={() => onChange(p.value)}
            className={
              "h-8 w-8 rounded-full border-2 transition " +
              (value.toLowerCase() === p.value.toLowerCase()
                ? "border-ink-900 scale-110"
                : "border-transparent hover:border-ink-300")
            }
            style={{ backgroundColor: p.value }}
          />
        ))}
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-8 rounded-full border border-ink-200 cursor-pointer"
          title="Custom color"
        />
        <input
          className="input max-w-[140px] font-mono text-sm"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}

function CtaRepeater({
  ctas,
  onChange,
}: {
  ctas: Cta[];
  onChange: (v: Cta[]) => void;
}) {
  function update(i: number, patch: Partial<Cta>) {
    onChange(ctas.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  }
  function add() {
    onChange([...ctas, { label: "", href: "", style: "primary" }]);
  }
  function remove(i: number) {
    onChange(ctas.filter((_, idx) => idx !== i));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="label mb-0">Hero CTAs</div>
        <button type="button" onClick={add} className="btn-ghost text-xs">
          <Plus size={12} /> Add CTA
        </button>
      </div>
      {ctas.length === 0 && (
        <div className="text-xs text-ink-500">No CTAs. Add a primary action button.</div>
      )}
      <div className="space-y-2">
        {ctas.map((c, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
            <input
              className="input"
              placeholder="Label"
              value={c.label}
              onChange={(e) => update(i, { label: e.target.value })}
            />
            <input
              className="input"
              placeholder="Href (/, #id, https://…)"
              value={c.href}
              onChange={(e) => update(i, { href: e.target.value })}
            />
            <select
              className="input"
              value={c.style}
              onChange={(e) => update(i, { style: e.target.value })}
            >
              {CTA_STYLES.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => remove(i)}
              className="btn-ghost text-brand-coral"
              aria-label="Remove"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionsRepeater({
  sections,
  onChange,
}: {
  sections: Section[];
  onChange: (v: Section[]) => void;
}) {
  function update(i: number, patch: Partial<Section>) {
    onChange(sections.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  }
  function add() {
    onChange([...sections, { kind: "text" }]);
  }
  function remove(i: number) {
    onChange(sections.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    const next = [...sections];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-ink-600">{sections.length} section{sections.length === 1 ? "" : "s"}</div>
        <button type="button" onClick={add} className="btn-ghost text-xs">
          <Plus size={12} /> Add section
        </button>
      </div>

      {sections.length === 0 && (
        <div className="rounded-2xl border border-dashed border-ink-200 p-8 text-center text-ink-500 text-sm">
          No sections yet. Add a text block, feature grid, or CTA band.
        </div>
      )}

      <div className="space-y-3">
        {sections.map((s, i) => (
          <div key={i} className="rounded-2xl border border-ink-200 p-4">
            <div className="flex items-center gap-2 mb-3">
              <select
                className="input flex-1"
                value={s.kind}
                onChange={(e) => update(i, { kind: e.target.value })}
              >
                {PAGE_SECTION_KINDS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                className="btn-ghost disabled:opacity-30"
                aria-label="Move up"
              >
                <ArrowUp size={14} />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === sections.length - 1}
                className="btn-ghost disabled:opacity-30"
                aria-label="Move down"
              >
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                className="btn-ghost text-brand-coral"
                aria-label="Remove"
              >
                <Trash2 size={14} />
              </button>
            </div>

            {/* Common: eyebrow + title */}
            {(s.kind === "text" || s.kind === "features" || s.kind === "image" || s.kind === "cta") && (
              <div className="grid gap-3 md:grid-cols-2 mb-3">
                <input
                  className="input"
                  placeholder="Eyebrow (optional)"
                  value={s.eyebrow ?? ""}
                  onChange={(e) => update(i, { eyebrow: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Title"
                  value={s.title ?? ""}
                  onChange={(e) => update(i, { title: e.target.value })}
                />
              </div>
            )}

            {(s.kind === "text" || s.kind === "cta") && (
              <textarea
                className="input min-h-20"
                placeholder="Body (optional) — blank line between paragraphs"
                value={s.body ?? ""}
                onChange={(e) => update(i, { body: e.target.value })}
              />
            )}

            {s.kind === "image" && (
              <input
                className="input"
                placeholder="Image URL"
                value={s.image ?? ""}
                onChange={(e) => update(i, { image: e.target.value })}
              />
            )}

            {s.kind === "features" && (
              <FeatureItemsRepeater
                items={s.items ?? []}
                onChange={(items) => update(i, { items })}
              />
            )}

            {s.kind === "gallery" && (
              <GalleryImagesRepeater
                images={s.images ?? []}
                onChange={(images) => update(i, { images })}
              />
            )}

            {s.kind === "cta" && (
              <div className="grid gap-3 md:grid-cols-2 mt-3">
                <input
                  className="input"
                  placeholder="CTA label"
                  value={s.ctaLabel ?? ""}
                  onChange={(e) => update(i, { ctaLabel: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="CTA href"
                  value={s.ctaHref ?? ""}
                  onChange={(e) => update(i, { ctaHref: e.target.value })}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function FeatureItemsRepeater({
  items,
  onChange,
}: {
  items: FeatureItem[];
  onChange: (v: FeatureItem[]) => void;
}) {
  function update(i: number, patch: Partial<FeatureItem>) {
    onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  }
  function add() {
    onChange([...items, { title: "", body: "", icon: "sparkles" }]);
  }
  function remove(i: number) {
    onChange(items.filter((_, idx) => idx !== i));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs text-ink-600">{items.length} feature item{items.length === 1 ? "" : "s"}</div>
        <button type="button" onClick={add} className="btn-ghost text-xs">
          <Plus size={12} /> Add feature
        </button>
      </div>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="grid grid-cols-[140px_1fr_2fr_auto] gap-2 items-start">
            <select
              className="input"
              value={it.icon ?? "sparkles"}
              onChange={(e) => update(i, { icon: e.target.value })}
            >
              {FEATURE_ICONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label.split(" — ")[0]}</option>
              ))}
            </select>
            <input
              className="input"
              placeholder="Title"
              value={it.title}
              onChange={(e) => update(i, { title: e.target.value })}
            />
            <input
              className="input"
              placeholder="Body"
              value={it.body ?? ""}
              onChange={(e) => update(i, { body: e.target.value })}
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="btn-ghost text-brand-coral"
              aria-label="Remove"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryImagesRepeater({
  images,
  onChange,
}: {
  images: string[];
  onChange: (v: string[]) => void;
}) {
  function update(i: number, value: string) {
    onChange(images.map((u, idx) => (idx === i ? value : u)));
  }
  function add() {
    onChange([...images, ""]);
  }
  function remove(i: number) {
    onChange(images.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs text-ink-600">
          {images.length} image{images.length === 1 ? "" : "s"} · paste any
          public URL (e.g. Unsplash / Google image link)
        </div>
        <button type="button" onClick={add} className="btn-ghost text-xs">
          <Plus size={12} /> Add image
        </button>
      </div>
      <div className="space-y-2">
        {images.map((url, i) => (
          <div key={i} className="grid grid-cols-[80px_1fr_auto_auto_auto] gap-2 items-center">
            <div
              className="h-12 w-20 rounded-lg bg-ink-100 bg-cover bg-center border border-ink-200"
              style={url ? { backgroundImage: `url(${url})` } : undefined}
            />
            <input
              className="input"
              placeholder="https://..."
              value={url}
              onChange={(e) => update(i, e.target.value)}
            />
            <button
              type="button"
              onClick={() => move(i, -1)}
              disabled={i === 0}
              className="btn-ghost disabled:opacity-30 text-xs"
              aria-label="Move up"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={() => move(i, 1)}
              disabled={i === images.length - 1}
              className="btn-ghost disabled:opacity-30 text-xs"
              aria-label="Move down"
            >
              ↓
            </button>
            <button
              type="button"
              onClick={() => remove(i)}
              className="btn-ghost text-brand-coral"
              aria-label="Remove"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeroPreview({ form }: { form: PageForm }) {
  const overlay = (form.heroOverlayOpacity ?? 30) / 100;
  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-ink-200 min-h-[360px] flex items-end text-white"
      style={{
        backgroundColor: form.heroBgColor ?? "#4A1620",
        backgroundImage: form.heroImage ? `url(${form.heroImage})` : undefined,
        backgroundSize: "cover",
        backgroundPosition:
          form.heroImagePosition === "left"
            ? "left center"
            : form.heroImagePosition === "center"
              ? "center"
              : "right center",
      }}
    >
      <div
        className="absolute inset-0"
        style={{ backgroundColor: form.heroBgColor ?? "#4A1620", opacity: overlay }}
      />
      <div className="relative p-6 w-full">
        {form.heroEyebrow && (
          <div className="text-[10px] uppercase tracking-wider opacity-80 mb-2">
            {form.heroEyebrow}
          </div>
        )}
        {form.heroKicker && (
          <div className="text-sm opacity-80 mb-1">{form.heroKicker}</div>
        )}
        {form.heroHeadline && (
          <div
            className="font-display text-3xl leading-tight"
            style={{ color: form.heroAccentColor ?? "#FCA5A5" }}
          >
            {form.heroHeadline}
          </div>
        )}
        {form.heroSubheadline && (
          <p className="mt-2 text-sm opacity-90 line-clamp-3">
            {form.heroSubheadline}
          </p>
        )}
        {form.heroFootnote && (
          <p className="mt-2 text-[11px] opacity-70">{form.heroFootnote}</p>
        )}
        {!!form.heroCtas?.length && (
          <div className="mt-4 flex flex-wrap gap-2">
            {form.heroCtas.map((c, i) => (
              <span
                key={i}
                className={
                  "px-3 py-1.5 rounded-full text-xs font-medium " +
                  (c.style === "accent"
                    ? ""
                    : c.style === "secondary"
                      ? "border border-white/60 text-white"
                      : c.style === "ghost"
                        ? "text-white underline"
                        : "bg-white text-ink-900")
                }
                style={
                  c.style === "accent"
                    ? {
                        backgroundColor: form.heroAccentColor ?? "#FCA5A5",
                        color: "#4A1620",
                      }
                    : undefined
                }
              >
                {c.label || "CTA"}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
