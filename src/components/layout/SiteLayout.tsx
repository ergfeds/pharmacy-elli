import { Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Footer from "./Footer";
import UniversalNav from "./UniversalNav";

export default function SiteLayout() {
  const { pathname } = useLocation();

  // Product pages render a fixed bottom Safety + Indication bar —
  // reserve space so the footer isn't covered.
  const hasFixedSafetyBar = pathname.startsWith("/medication/");

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen flex flex-col relative"
    >
      {/* One universal header, rendered on every public page.
          Always absolute so every page controls its own top band /
          hero treatment consistently. Every page leaves room with
          pt-28 / md:pt-32 (see PageHero). */}
      <div className="absolute top-0 left-0 right-0 z-40">
        <UniversalNav />
      </div>

      <Outlet />
      {hasFixedSafetyBar && <div aria-hidden className="h-[220px] md:h-[180px]" />}
      <Footer />
    </motion.div>
  );
}
