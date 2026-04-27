import { motion } from "framer-motion";
import { WEB_IMAGES } from "@/lib/webImages";

/**
 * Small, consistent navy hero band used on supporting pages
 * (checkout, confirmation, 404, etc.) so every page has the same
 * top-of-page visual rhythm as the home and product pages.
 */
export default function PageHero({
  eyebrow,
  title,
  subtitle,
  accent = "#FCA5A5",
  image = WEB_IMAGES.pharmacyCare,
  imagePosition = "right center",
  overlayOpacity = 0.72,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  accent?: string;
  image?: string;
  imagePosition?: string;
  overlayOpacity?: number;
  children?: React.ReactNode;
}) {
  return (
    <section
      className="relative overflow-hidden bg-brand-navyDeep text-white pt-28 md:pt-32 pb-12 md:pb-16"
      style={{
        backgroundImage: `url(${image})`,
        backgroundSize: "cover",
        backgroundPosition: imagePosition,
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ backgroundColor: "#2A0B12", opacity: overlayOpacity }}
      />
      {/* ambient blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-20 h-[420px] w-[420px] rounded-full blur-3xl opacity-30"
        style={{ background: `radial-gradient(circle, ${accent} 0%, transparent 60%)` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-20 -left-20 h-[320px] w-[320px] rounded-full blur-3xl opacity-20"
        style={{ background: "radial-gradient(circle, #FB7185 0%, transparent 60%)" }}
      />
      <div className="container-x relative z-10">
        {eyebrow && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-[11px] uppercase tracking-[0.2em] text-white/70"
          >
            {eyebrow}
          </motion.div>
        )}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="font-display mt-2"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-3 max-w-2xl text-white/80"
          >
            {subtitle}
          </motion.p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
