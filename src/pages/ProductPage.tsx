import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Plus, Minus, Check } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { formatPrice } from "@/lib/utils";
import {
  productTypeLabel,
  dosageFormLabel,
  productTypeNoun,
  productActionVerb,
  productSelectionTitle,
  productFormSummary,
} from "@/lib/catalog";
import { WEB_IMAGES } from "@/lib/webImages";
import SEO from "@/components/seo/SEO";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = useQuery(api.products.getBySlug, slug ? { slug } : "skip");

  if (product === undefined) {
    return (
      <div className="min-h-screen grid place-items-center bg-ink-50">
        <div className="animate-pulse text-ink-500">Loading…</div>
      </div>
    );
  }
  if (product === null) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="text-center">
          <h2>Medication not found.</h2>
          <Link to="/" className="btn-primary mt-4">Back home</Link>
        </div>
      </div>
    );
  }

  const accent = product.accentColor ?? "#FCA5A5";
  const navy = product.heroBgColor ?? "#4A1620";
  const hasSafetyBar = !!(product.safetySummaryBody || product.indicationBody);

  // Per-product SEO keywords. Combined with the global weight-loss bank in
  // <SEO />, this produces a strong "buy <brand> online" topical signal.
  const productKeywords: string[] = [
    product.name,
    `${product.name} ${product.generic ?? ""}`.trim(),
    `buy ${product.name} online`,
    `${product.name} price`,
    `${product.name} cost`,
    `${product.name} dosage`,
    `${product.name} side effects`,
    `${product.name} reviews`,
    `${product.name} subscription`,
    `${product.name} prescription`,
    `${product.name} vs Ozempic`,
    `${product.name} vs Wegovy`,
    `${product.name} weight loss`,
    `order ${product.name}`,
    `where to buy ${product.name}`,
    product.generic ?? "",
    product.generic ? `${product.generic} weight loss` : "",
    product.generic ? `${product.generic} injection` : "",
    product.generic ? `compounded ${product.generic}` : "",
    productTypeLabel(product.type),
    `${productTypeLabel(product.type)} weight loss`,
    ...(product.dosages ?? []).map((d: any) => `${product.name} ${d.label}`),
    ...(product.indications ?? []),
  ].filter(Boolean) as string[];

  const seoTitle =
    product.metaTitle ||
    `${product.name}${product.generic ? ` (${product.generic})` : ""} — ${productTypeLabel(product.type)} for weight loss`;
  const seoDescription =
    product.metaDescription ||
    product.shortTagline ||
    product.description?.slice(0, 200);

  return (
    <div className="relative bg-[#EFEEF7]">
      <SEO
        title={seoTitle}
        description={seoDescription}
        keywords={productKeywords}
        image={product.heroBackgroundImage || product.heroImage}
        canonicalPath={`/medication/${product.slug}`}
        type="product"
      />
      {/* Navbar rendered universally by SiteLayout */}
      {/* HERO */}
      <ProductHero product={product as any} navy={navy} accent={accent} />

      {/* HIGHLIGHTS */}
      {product.highlights && product.highlights.length > 0 && (
        <HighlightsSection product={product as any} accent={accent} />
      )}

      {/* Select Safety */}
      {product.selectSafetyBody && (
        <section className="bg-[#EFEEF7]">
          <div className="container-narrow py-10 md:py-14">
            <div className="max-w-3xl">
              {product.selectSafetyTitle && <p className="font-semibold text-ink-900 mb-4">{product.selectSafetyTitle}</p>}
              <p className="font-bold mb-3 text-ink-900">Warning:</p>
              <p className="font-semibold text-ink-900 leading-relaxed whitespace-pre-line">
                {product.selectSafetyBody}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Dosages + Checkout CTA */}
      {product.dosages && product.dosages.length > 0 && (
        <DosageSection product={product as any} accent={accent} navy={navy} />
      )}

      {/* Benefits / How it works (lighter treatment now, secondary content) */}
      {(product.benefits?.length || product.howItWorks) && (
        <section className="bg-white">
          <div className="container-narrow py-16 md:py-20">
            <div className="grid gap-10 md:grid-cols-2">
              {product.howItWorks && (
                <div>
                  <span className="chip">How it works</span>
                  <h2 className="mt-3 font-display">Inside your body.</h2>
                  <p className="mt-4 text-ink-700 leading-relaxed">{product.howItWorks}</p>
                </div>
              )}
              {product.benefits && product.benefits.length > 0 && (
                <div className="space-y-4">
                  {product.benefits.map((b: any, i: number) => (
                    <div key={i} className="rounded-2xl border border-ink-100 p-5">
                      <div className="font-semibold text-ink-900">{b.title}</div>
                      <div className="mt-1 text-sm text-ink-600">{b.body}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Persistent safety + indication bar (outside content; fixed positioned) */}
      {hasSafetyBar && <SafetyIndicationBar product={product as any} />}
    </div>
  );
}

// -------------------- HERO --------------------

function ProductHero({ product, navy, accent }: { product: any; navy: string; accent: string }) {
  const imagePos = product.heroImagePosition ?? "right";
  const overlay = (product.heroOverlayOpacity ?? 20) / 100;
  const headline = product.heroHeadline || product.name;
  const formSummary = productFormSummary(product);
  const formLabels: string[] = Array.from(
    new Set(
      (product.dosages ?? [])
        .map((d: any) => dosageFormLabel(d.form))
        .filter((s: unknown): s is string => typeof s === "string" && s.length > 0),
    ),
  );
  const fallbackByType =
    product.type === "injectable"
      ? WEB_IMAGES.injectableHero
      : product.type === "tablet" || product.type === "capsule" || product.type === "oral_solution"
        ? WEB_IMAGES.oralHero
        : WEB_IMAGES.medicationShelf;
  const heroImage =
    (product.heroBackgroundImage && product.heroBackgroundImage.trim()) || fallbackByType;
  const usingFallback = !product.heroBackgroundImage;

  return (
    <section className="relative isolate overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage: usingFallback
            ? `linear-gradient(135deg, rgba(42,11,18,0.55), rgba(74,22,32,0.55)), url(${heroImage})`
            : `url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition:
            imagePos === "left" ? "left center" : imagePos === "center" ? "center" : "right center",
        }}
      />
      {/* Dim overlay */}
      <div className="absolute inset-0 -z-10" style={{ background: `rgba(0,0,0,${overlay})` }} />

      {/* Content */}
      <div className="container-wide min-h-[68vh] md:min-h-[72vh] flex items-center pt-24 md:pt-28 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-xl rounded-[28px] p-6 md:p-8 text-white shadow-2xl"
          style={{ background: navy }}
        >
          {product.heroEyebrow && (
            <p className="text-[13px] leading-relaxed font-medium opacity-95 mb-7">
              {product.heroEyebrow}
            </p>
          )}

          <div className="mb-4 flex flex-wrap gap-2">
            {formSummary && (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
                {formSummary}
              </span>
            )}
            {formLabels.slice(0, 4).map((label) => (
              <span key={label} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
                {label}
              </span>
            ))}
            {product.requiresPrescription ? (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
                Rx required
              </span>
            ) : (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
                Pharmacist review
              </span>
            )}
          </div>

          {product.heroKicker && (
            <p className="font-display text-3xl md:text-4xl font-bold tracking-tight leading-tight">
              {product.heroKicker}
            </p>
          )}

          <h1
            className="font-display font-bold tracking-tight leading-[1.02]"
            style={{ color: accent, fontSize: "clamp(2.5rem, 6vw, 4.25rem)" }}
          >
            {headline}
            {product.trademark && <sup className="text-[0.5em] align-top ml-1">™</sup>}
          </h1>

          {product.generic && (
            <p className="mt-3 font-display text-xl md:text-2xl opacity-95">({product.generic})</p>
          )}

          {product.heroTagline && (
            <p className="mt-5 text-base md:text-lg font-medium leading-snug">
              {product.heroTagline}
            </p>
          )}

          {product.heroTaglineFootnote && (
            <p className="mt-3 text-sm opacity-80 leading-relaxed">{product.heroTaglineFootnote}</p>
          )}

          {product.heroCtas && product.heroCtas.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3">
              {product.heroCtas.map((c: any, i: number) => (
                <HeroCtaButton key={i} cta={c} accent={accent} />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

function HeroCtaButton({ cta, accent }: { cta: { label: string; href: string; style: string }; accent: string }) {
  const base = "group inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-all will-change-transform hover:-translate-y-0.5";
  const classes =
    cta.style === "primary"
      ? "bg-white text-ink-900 hover:shadow-lg"
      : cta.style === "accent"
      ? "text-ink-900 shadow hover:shadow-lg"
      : cta.style === "ghost"
      ? "text-white/90 underline underline-offset-4 hover:text-white"
      : "border border-white/50 text-white hover:bg-white hover:text-ink-900";
  const style = cta.style === "accent" ? { background: accent } : undefined;

  const isInternal = cta.href.startsWith("/");
  const Comp: any = isInternal ? Link : "a";
  const props = isInternal ? { to: cta.href } : { href: cta.href };

  return (
    <Comp {...props} className={`${base} ${classes}`} style={style}>
      {cta.label}
      <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
    </Comp>
  );
}

// -------------------- HIGHLIGHTS --------------------

function HighlightsSection({ product, accent }: { product: any; accent: string }) {
  return (
    <section id="results" className="bg-[#EFEEF7]">
      <div className="container-narrow py-16 md:py-20">
        <h2 className="font-display text-3xl md:text-5xl font-bold text-ink-900 mb-10">
          {product.highlightsTitle || `Highlights about ${product.name}`}
        </h2>
        <div className="space-y-0 border-t border-ink-200">
          {product.highlights.map((h: any, i: number) => (
            <HighlightItem key={i} item={h} accent={accent} />
          ))}
        </div>
      </div>
    </section>
  );
}

function HighlightItem({ item, accent }: { item: any; accent: string }) {
  const [open, setOpen] = useState(!!item.defaultOpen);
  return (
    <div className="border-b border-ink-200">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-7 md:py-8 text-left group"
      >
        <h3 className="font-display text-xl md:text-2xl font-bold text-ink-900 pr-6">{item.question}</h3>
        <span
          className={`shrink-0 h-9 w-9 rounded-full border border-ink-300 grid place-items-center transition-all ${
            open ? "text-white" : "text-ink-900 group-hover:border-ink-900"
          }`}
          style={open ? { background: "#111827", borderColor: "#111827" } : undefined}
        >
          {open ? <Minus size={16} /> : <Plus size={16} />}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-8 max-w-3xl">
              <div className="text-ink-700 leading-relaxed whitespace-pre-line">{item.answer}</div>

              {item.calloutTitle && (
                <p className="mt-6 font-semibold text-ink-900">{item.calloutTitle}</p>
              )}
              {item.calloutBody && (
                <div className="mt-3 text-ink-900 font-semibold leading-relaxed whitespace-pre-line">
                  {item.calloutBody}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// -------------------- DOSAGES --------------------

function DosageSection({ product, accent, navy }: { product: any; accent: string; navy: string }) {
  // Distinct medication forms across dosages — used when a product offers more
  // than one form (e.g. injectable pen + tablet) so customers pick form first.
  const forms: string[] = Array.from(
    new Set((product.dosages ?? []).map((d: any) => d.form).filter(Boolean)),
  );
  const hasMultipleForms = forms.length > 1;

  const [selectedForm, setSelectedForm] = useState<string>(forms[0] ?? "");
  const visibleDosages = hasMultipleForms
    ? product.dosages.filter((d: any) => d.form === selectedForm)
    : product.dosages;

  const [selectedId, setSelectedId] = useState<string>(visibleDosages[0]?._id ?? "");
  // When the user switches form, auto-select the first dosage of that form.
  useEffect(() => {
    if (!visibleDosages.find((d: any) => d._id === selectedId)) {
      setSelectedId(visibleDosages[0]?._id ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedForm]);

  const [purchaseType, setPurchaseType] = useState<"one_time" | "subscription">(
    product.allowSubscription ? "subscription" : "one_time",
  );
  const selected =
    visibleDosages.find((d: any) => d._id === selectedId) ?? visibleDosages[0];
  const price =
    purchaseType === "subscription" && selected?.subscriptionPrice
      ? selected.subscriptionPrice
      : selected?.oneTimePrice ?? 0;
  const actionVerb = productActionVerb(product.type);
  const typeNoun = productTypeNoun(product.type);
  const formSummary = productFormSummary(product);

  return (
    <section id="coverage" className="bg-white">
      <div className="container-narrow py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_360px] items-start">
          <div>
            <span className="chip" style={{ background: `${accent}22`, color: navy }}>
              {formSummary || productTypeLabel(product.type)}
            </span>
            <h2 className="mt-3 font-display">{productSelectionTitle(product.type)}</h2>
            <p className="mt-3 text-ink-700">
              Choose the {typeNoun} option you want to {actionVerb}. Every order is reviewed
              by a licensed pharmacist before dispatch.
              {product.requiresPrescription && " If you do not have a prescription, your order will be held for pharmacist review."}
            </p>

            {hasMultipleForms && (
              <div className="mt-6">
                <div className="text-xs font-medium uppercase tracking-wider text-ink-500 mb-2">
                  Choose medication form
                </div>
                <div className="flex flex-wrap gap-2">
                  {forms.map((f) => {
                    const active = f === selectedForm;
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setSelectedForm(f)}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                          active
                            ? "border-ink-900 bg-ink-900 text-white shadow-md"
                            : "border-ink-200 bg-white text-ink-700 hover:border-ink-400"
                        }`}
                      >
                        {dosageFormLabel(f)}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-ink-500">
                  Pick how you want to take {product.name}, then choose a strength below.
                </p>
              </div>
            )}

            <div className="mt-6 space-y-3">
              {visibleDosages.map((d: any) => {
                const active = d._id === selectedId;
                return (
                  <button
                    key={d._id}
                    type="button"
                    disabled={!d.inStock}
                    onClick={() => setSelectedId(d._id)}
                    className={`w-full text-left rounded-2xl p-4 border transition-all ${
                      active ? "border-ink-900 shadow-md" : "border-ink-100 hover:border-ink-300"
                    } ${!d.inStock ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="font-semibold text-ink-900">{d.label}</div>
                        <div className="text-xs text-ink-500 mt-0.5">
                          {[
                            d.strength,
                            dosageFormLabel(d.form),
                            d.quantity,
                            d.cycleLabel,
                          ].filter(Boolean).join(" · ")}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-display text-lg font-bold text-ink-900">
                          {formatPrice(
                            purchaseType === "subscription" && d.subscriptionPrice
                              ? d.subscriptionPrice
                              : d.oneTimePrice,
                          )}
                        </div>
                        {active && <Check size={14} className="inline text-brand-redDeep mt-0.5" />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {product.allowSubscription && (
              <div className="mt-6 inline-flex rounded-full bg-ink-100 p-1 text-sm">
                {(["subscription", "one_time"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setPurchaseType(t)}
                    className={`px-4 py-1.5 rounded-full transition ${
                      purchaseType === t ? "bg-white shadow text-ink-900 font-medium" : "text-ink-500"
                    }`}
                  >
                    {t === "subscription" ? `Subscribe & save${product.subscriptionSavingsPct ? ` ${product.subscriptionSavingsPct}%` : ""}` : "One-time"}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sticky order summary */}
          <aside className="md:sticky md:top-24 rounded-3xl p-6 text-white shadow-soft-xl" style={{ background: navy }}>
            <div className="text-xs uppercase tracking-wider opacity-80">Your selection</div>
            <h3 className="mt-1 font-display font-bold" style={{ color: accent }}>
              {product.name}
            </h3>
            <div className="text-sm opacity-85 mt-0.5">
              {[selected?.label, dosageFormLabel(selected?.form)].filter(Boolean).join(" · ")}
            </div>

            <div className="mt-6 flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-wider opacity-70">
                {purchaseType === "subscription" ? "per cycle" : "one-time"}
              </span>
              <span className="font-display text-3xl font-bold">{formatPrice(price)}</span>
            </div>
            <div className="mt-1 text-xs opacity-70">{selected?.cycleLabel ?? ""}</div>

            <Link
              to={`/checkout/${product.slug}?dosage=${selectedId}&type=${purchaseType}`}
              className="mt-6 btn-primary w-full justify-center"
            >
              Start order <ArrowRight size={16} />
            </Link>
            <p className="mt-3 text-[11px] opacity-75 text-center">
              Pharmacist-reviewed · {formSummary || productTypeLabel(product.type)}
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

// -------------------- STICKY SAFETY + INDICATION BAR --------------------

function SafetyIndicationBar({ product }: { product: any }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-ink-200 shadow-[0_-8px_32px_rgba(15,23,42,0.08)]">
      <div className="container-wide">
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="py-5 grid gap-6 md:grid-cols-2">
                <div className="min-w-0">
                  {product.safetySummaryTitle && (
                    <p className="text-xs font-bold text-[#2F3FAA] tracking-wide">
                      {product.safetySummaryTitle}
                    </p>
                  )}
                  <div className="mt-2 text-xs text-ink-700 max-h-32 overflow-y-auto scroll-thin pr-2 whitespace-pre-line leading-relaxed">
                    {product.safetySummaryBody}
                  </div>
                </div>
                <div className="min-w-0">
                  {product.indicationTitle && (
                    <p className="text-xs font-bold text-[#2F3FAA] tracking-wide">
                      {product.indicationTitle}
                    </p>
                  )}
                  <div className="mt-2 text-xs text-ink-700 max-h-32 overflow-y-auto scroll-thin pr-2 whitespace-pre-line leading-relaxed">
                    {product.indicationBody}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="absolute -top-4 right-6 h-8 w-8 rounded-full bg-white border border-ink-200 shadow grid place-items-center text-[#2F3FAA] hover:shadow-md transition"
        title={open ? "Collapse" : "Expand"}
      >
        {open ? <Minus size={14} /> : <Plus size={14} />}
      </button>
    </div>
  );
}
