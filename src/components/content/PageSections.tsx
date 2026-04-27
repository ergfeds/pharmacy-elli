import { motion } from "framer-motion";
import {
  ShieldCheck,
  Sparkles,
  Truck,
  Stethoscope,
  Heart,
  Clock,
  Pill,
  Phone,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { WEB_IMAGES } from "@/lib/webImages";

const ICONS: Record<string, LucideIcon> = {
  shield: ShieldCheck,
  sparkles: Sparkles,
  truck: Truck,
  stethoscope: Stethoscope,
  heart: Heart,
  clock: Clock,
  pill: Pill,
  phone: Phone,
};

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

/** Render an ordered array of CMS content sections. */
export default function PageSections({ sections }: { sections?: Section[] }) {
  if (!sections || sections.length === 0) return null;
  return (
    <>
      {sections.map((s, i) => (
        <SectionRenderer key={i} s={s} index={i} />
      ))}
    </>
  );
}

function SectionRenderer({ s, index }: { s: Section; index: number }) {
  const inner = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.7, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
    >
      {(s.eyebrow || s.title) && (
        <div className="mb-8 max-w-2xl">
          {s.eyebrow && <span className="chip-red">{s.eyebrow}</span>}
          {s.title && <h2 className="mt-3 font-display">{s.title}</h2>}
        </div>
      )}

      {s.kind === "text" && s.body && <Prose body={s.body} />}

      {s.kind === "features" && s.items && s.items.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {s.items.map((it, idx) => {
            const Icon = ICONS[it.icon ?? "sparkles"] ?? Sparkles;
            return (
              <div
                key={idx}
                className="rounded-3xl border border-ink-100 bg-white p-6 shadow-soft hover:shadow-lift transition-all duration-500 hover:-translate-y-1"
              >
                <div className="h-10 w-10 rounded-xl grid place-items-center bg-brand-red/20">
                  <Icon size={20} className="text-brand-redDeep" />
                </div>
                <div className="mt-4 font-medium text-ink-900">{it.title}</div>
                {it.body && <p className="mt-1.5 text-sm text-ink-500">{it.body}</p>}
              </div>
            );
          })}
        </div>
      )}

      {s.kind === "image" && (
        <div className="rounded-3xl overflow-hidden border border-ink-100 shadow-soft">
          <img
            src={s.image ?? WEB_IMAGES.pharmacist}
            alt={s.title ?? "Pharmacy care"}
            className="h-[360px] w-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      {s.kind === "gallery" && s.images && s.images.length > 0 && (
        <div>
          {s.body && <Prose body={s.body} />}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {s.images.map((src, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10% 0px" }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="group relative rounded-3xl overflow-hidden border border-ink-100 shadow-soft hover:shadow-lift transition-all duration-500"
              >
                <img
                  src={src}
                  alt={`${s.title ?? "Slim course"} ${idx + 1}`}
                  loading="lazy"
                  className="h-72 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {s.kind === "cta" && (
        <div className="rounded-3xl bg-brand-navyDeep text-white p-10 md:p-14 text-center">
          {s.body && <p className="max-w-xl mx-auto text-white/80">{s.body}</p>}
          {s.ctaLabel && s.ctaHref && (
            <Link to={s.ctaHref} className="btn-primary mt-6 inline-flex">
              {s.ctaLabel} <ArrowRight size={16} />
            </Link>
          )}
        </div>
      )}
    </motion.div>
  );

  return (
    <section className="container-x py-16 md:py-24">{inner}</section>
  );
}

function Prose({ body }: { body: string }) {
  const paras = body.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className="prose max-w-3xl space-y-4">
      {paras.map((p, i) => (
        <p key={i} className="text-ink-700 leading-relaxed">{p}</p>
      ))}
    </div>
  );
}
