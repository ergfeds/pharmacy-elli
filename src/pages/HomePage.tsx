import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { ArrowRight, ShieldCheck, Truck, Stethoscope, Sparkles } from "lucide-react";
import { api } from "../../convex/_generated/api";
import PageSections from "@/components/content/PageSections";
import { dosageFormLabel, productFormSummary } from "@/lib/catalog";
import { WEB_IMAGES } from "@/lib/webImages";
import SEO from "@/components/seo/SEO";
import { useNavDrawer } from "@/stores/navDrawer";

// Hrefs that should open the navbar drawer (live product menu) instead of
// scrolling to an anchor or navigating away. The CMS-default "Shop
// medications" CTA uses `#medications`, so we treat it as a drawer trigger.
const DRAWER_HREFS = new Set(["#medications", "#shop", "#menu", "#nav", "#drawer"]);
// Fallback: open the drawer when the CTA label clearly means "browse the
// catalogue", regardless of what href the admin saved in the CMS.
const DRAWER_LABEL_RE = /\b(shop|browse|medication|medicine|catalog|menu|drugs?)\b/i;

function isDrawerCta(c: { href?: string; label?: string }): boolean {
  const href = (c.href ?? "").trim();
  if (!href) return true;          // empty href → safer to open the drawer
  if (DRAWER_HREFS.has(href)) return true;
  return DRAWER_LABEL_RE.test(c.label ?? "");
}

export default function HomePage() {
  const products = useQuery(api.products.list, { activeOnly: true });
  const page = useQuery(api.pages.getByKey, { key: "home" });
  const openDrawer = useNavDrawer((s) => s.setOpen);

  // Build a keyword string that includes every active product name + generic
  // so the homepage ranks for "buy zepbound", "tirzepatide online", etc.
  const productKeywords = (products ?? []).flatMap((p: any) => [
    p.name,
    `buy ${p.name} online`,
    `${p.name} price`,
    `${p.name} subscription`,
    p.generic,
    p.generic ? `${p.generic} weight loss` : undefined,
  ]).filter(Boolean) as string[];

  // Fallback values so the hero renders before (or without) CMS data.
  const navy = page?.heroBgColor ?? "#4A1620";
  const accent = page?.heroAccentColor ?? "#FCA5A5";
  const heroImage = page?.heroImage ?? WEB_IMAGES.homeHero;
  const overlay = (page?.heroOverlayOpacity ?? 35) / 100;
  const heroEyebrow = page?.heroEyebrow ?? "Clinician-reviewed · Discreet delivery";
  const heroHeadline = page?.heroHeadline ?? "Medicine that meets you where you are.";
  const heroSub =
    page?.heroSubheadline ??
    "Browse Eli Lilly medications, get pharmacist-reviewed orders, and have them delivered — all in one place.";
  const heroFootnote = page?.heroFootnote;
  const ctas =
    (page?.heroCtas && page.heroCtas.length > 0
      ? page.heroCtas
      : [
          { label: "Shop medications", href: "#medications", style: "accent" },
          { label: "How it works", href: "#medications", style: "ghost" },
        ]) ?? [];

  return (
    <div className="flex-1">
      <SEO
        title={page?.metaTitle || "Weight loss medications, pharmacist-reviewed"}
        description={
          page?.metaDescription ||
          "Buy Eli Lilly weight-loss medications online. Zepbound (tirzepatide), Mounjaro, and other GLP-1 therapies — pharmacist-reviewed orders, prescription support, and discreet delivery."
        }
        keywords={productKeywords}
        canonicalPath="/"
      />
      {/* HERO */}
      <section
        className="relative overflow-hidden text-white min-h-[88vh] flex flex-col"
        style={{
          backgroundColor: navy,
          backgroundImage: heroImage ? `url(${heroImage})` : undefined,
          backgroundSize: "cover",
          backgroundPosition:
            page?.heroImagePosition === "left"
              ? "left center"
              : page?.heroImagePosition === "center"
                ? "center"
                : "right center",
        }}
      >
        {/* overlay dim */}
        {heroImage && (
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: navy, opacity: overlay }}
          />
        )}

        {/* ambient gradient blob */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-20 h-[560px] w-[560px] rounded-full blur-3xl opacity-40"
          style={{ background: `radial-gradient(circle, ${accent} 0%, transparent 60%)` }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-20 h-[480px] w-[480px] rounded-full blur-3xl opacity-30"
          style={{ background: "radial-gradient(circle, #FB7185 0%, transparent 60%)" }}
        />

        <div className="container-x relative z-10 pt-24 md:pt-32 pb-20 grid md:grid-cols-[1.1fr_0.9fr] gap-12 items-center flex-1">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
            }}
          >
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur px-4 py-1.5 text-sm"
            >
              <Sparkles size={14} style={{ color: accent }} />
              {heroEyebrow}
            </motion.span>

            {page?.heroKicker && (
              <motion.div variants={fadeUp} className="mt-5 text-sm text-white/80">
                {page.heroKicker}
              </motion.div>
            )}

            <motion.h1
              variants={fadeUp}
              className="mt-3 font-display"
              style={{ color: "white" }}
            >
              {heroHeadline.split(/\s+/).slice(0, 1).join(" ")}{" "}
              <span style={{ color: accent }}>
                {heroHeadline.split(/\s+/).slice(1).join(" ") || ""}
              </span>
            </motion.h1>

            <motion.p variants={fadeUp} className="mt-5 max-w-xl text-white/80">
              {heroSub}
            </motion.p>

            {heroFootnote && (
              <motion.p variants={fadeUp} className="mt-2 text-xs text-white/60">
                {heroFootnote}
              </motion.p>
            )}

            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
              {ctas.map((c, i) => {
                const common = "inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium transition-all";
                const styleClasses =
                  c.style === "secondary"
                    ? `${common} border border-white/60 text-white hover:bg-white/10`
                    : c.style === "ghost"
                      ? `${common} text-white hover:bg-white/10`
                      : c.style === "accent"
                        ? common
                        : `${common} bg-white text-ink-900 hover:-translate-y-0.5`;
                const inlineStyle =
                  c.style === "accent" ? { backgroundColor: accent, color: navy } : undefined;
                const content =
                  c.style === "accent" ? (
                    <>
                      {c.label} <ArrowRight size={16} />
                    </>
                  ) : (
                    c.label
                  );

                // Open the navbar drawer (live product menu) for "shop" CTAs.
                if (isDrawerCta(c)) {
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => openDrawer(true)}
                      className={styleClasses}
                      style={inlineStyle}
                    >
                      {content}
                    </button>
                  );
                }
                // Anchor links (#foo) → use plain <a> so the browser scrolls
                // to that section. Use react-router <Link> for real routes.
                if (c.href.startsWith("#")) {
                  return (
                    <a key={i} href={c.href} className={styleClasses} style={inlineStyle}>
                      {content}
                    </a>
                  );
                }
                return (
                  <Link key={i} to={c.href} className={styleClasses} style={inlineStyle}>
                    {content}
                  </Link>
                );
              })}
            </motion.div>

            <motion.div variants={fadeUp} className="mt-12 grid grid-cols-3 gap-4 max-w-lg">
              {[
                { I: ShieldCheck, t: "Pharmacist\nreviewed" },
                { I: Stethoscope, t: "Clinical\noversight" },
                { I: Truck, t: "Discreet\ndelivery" },
              ].map(({ I, t }) => (
                <div key={t} className="rounded-2xl bg-white/5 backdrop-blur p-4 text-center border border-white/10">
                  <I size={20} className="mx-auto" style={{ color: accent }} />
                  <div className="mt-2 text-xs text-white/80 whitespace-pre-line leading-tight">{t}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Decorative hero panel (hidden when user uploads a full-bleed photo) */}
          {!heroImage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
              className="hidden md:block relative"
            >
              <HeroIllustration accent={accent} />
            </motion.div>
          )}
        </div>
      </section>

      {/* MEDICATIONS DIRECTORY */}
      <section id="medications" className="container-x py-20 md:py-28">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <span className="chip-red">Our medications</span>
            <h2 className="mt-3 font-display">Choose your path.</h2>
          </div>
          <p className="max-w-md text-ink-500">
            Every medication has its own page with dosages, pricing, and safety information.
            Admins create new medications dynamically — nothing is hardcoded.
          </p>
        </div>

        {!products ? (
          <ProductGridSkeleton />
        ) : products.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* CMS-managed content sections below the catalog */}
      <PageSections sections={page?.sections as any} />
    </div>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

function ProductCard({ product, index }: { product: any; index: number }) {
  const accent = product.accentColor ?? "#FCA5A5";
  const bg = product.heroBgColor ?? "#4A1620";
  const firstForm = dosageFormLabel(product.dosages?.[0]?.form);
  const formSummary = productFormSummary(product);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        to={`/medication/${product.slug}`}
        className="group block rounded-3xl overflow-hidden border border-ink-100 hover:border-ink-300 shadow-soft hover:shadow-lift transition-all duration-500 ease-out-expo hover:-translate-y-1"
      >
        <div
          className="relative h-48 p-6 flex flex-col justify-end text-white overflow-hidden"
          style={{ background: bg }}
        >
          <div
            aria-hidden
            className="absolute -top-12 -right-12 h-48 w-48 rounded-full blur-2xl opacity-40 transition-transform duration-700 group-hover:scale-125"
            style={{ background: accent }}
          />
          <div className="relative">
            <div className="text-xs uppercase tracking-widest text-white/70">
              {[formSummary, firstForm].filter(Boolean).join(" · ")}
            </div>
            <div className="mt-1 flex items-baseline gap-1 font-display text-3xl font-bold tracking-tight">
              <span style={{ color: accent }}>{product.name.slice(0, Math.ceil(product.name.length / 2))}</span>
              <span>{product.name.slice(Math.ceil(product.name.length / 2))}</span>
              <span style={{ color: accent }}>»</span>
            </div>
            {product.generic && (
              <div className="text-xs text-white/70 mt-0.5">({product.generic})</div>
            )}
          </div>
        </div>
        <div className="p-6 bg-white">
          <h4 className="text-ink-900">{product.shortTagline}</h4>
          <p className="mt-2 text-ink-500 line-clamp-2">{product.description}</p>
          <div className="mt-5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-sm text-ink-700 group-hover:text-ink-900 transition-colors">
              View details
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </div>
            {product.requiresPrescription ? (
              <span className="chip">Rx required</span>
            ) : (
              <span className="chip-red">No Rx needed</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-3xl overflow-hidden border border-ink-100">
          <div className="h-48 bg-ink-100 animate-pulse" />
          <div className="p-6 space-y-3">
            <div className="h-5 w-2/3 bg-ink-100 rounded animate-pulse" />
            <div className="h-4 w-full bg-ink-100 rounded animate-pulse" />
            <div className="h-4 w-4/5 bg-ink-100 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card p-10 text-center">
      <Sparkles className="mx-auto text-brand-red" size={32} />
      <h3 className="mt-4">No medications yet</h3>
      <p className="mt-2 text-ink-500">
        Medications will appear here soon.
      </p>
    </div>
  );
}

function HeroIllustration({ accent = "#FCA5A5" }: { accent?: string }) {
  return (
    <svg viewBox="0 0 520 520" className="w-full h-auto" aria-hidden>
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
      </defs>
      <circle cx="260" cy="260" r="220" fill="none" stroke="url(#g1)" strokeWidth="1" opacity="0.3" />
      <circle cx="260" cy="260" r="170" fill="none" stroke="url(#g1)" strokeWidth="1" opacity="0.5" />
      <g transform="translate(180 140) rotate(15 80 160)">
        <rect x="60" y="20" width="60" height="240" rx="30" fill="#FFF1F2" />
        <rect x="60" y="20" width="60" height="60" rx="30" fill={accent} />
        <circle cx="90" cy="50" r="6" fill="#2A0B12" />
        <rect x="70" y="120" width="40" height="8" rx="4" fill="#2A0B12" opacity="0.15" />
        <rect x="70" y="140" width="40" height="8" rx="4" fill="#2A0B12" opacity="0.15" />
        <rect x="70" y="160" width="40" height="8" rx="4" fill="#2A0B12" opacity="0.15" />
        <rect x="80" y="260" width="20" height="40" rx="4" fill="#2A0B12" />
      </g>
      {[
        [90, 120], [420, 140], [100, 400], [430, 380], [260, 80], [260, 460],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 6 : 4} fill={i % 2 === 0 ? accent : "#F5F2EA"} opacity="0.8" />
      ))}
    </svg>
  );
}
