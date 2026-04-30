import { useEffect } from "react";

/**
 * Lightweight SEO/meta tag manager (no react-helmet dependency).
 *
 * Sets `document.title`, description, keywords, canonical, robots, and the
 * OpenGraph / Twitter card tags so the page's preview cards on Google,
 * Facebook, X, WhatsApp, iMessage, etc. render correctly with the right
 * weight-loss keywords for SEO ranking.
 *
 * All tags written here are tagged with `data-pel-seo="1"` so they can be
 * re-set or cleaned up on navigation without disturbing static tags.
 */
export type SEOProps = {
  title?: string;
  description?: string;
  /** Comma-separated keyword string OR array. */
  keywords?: string | string[];
  image?: string;
  canonicalPath?: string; // e.g. "/medication/zepbound"
  type?: "website" | "article" | "product";
  noIndex?: boolean;
};

const SITE_NAME = "Pharmacy Eli Lilly";
const SITE_URL = "https://www.pharmacy-eli-lilly.com";

// Curated weight-loss / GLP-1 keyword bank. Combined with per-page keywords
// to give search engines a strong topical signal across the site.
export const WEIGHT_LOSS_KEYWORDS = [
  "weight loss medication",
  "weight loss pills",
  "weight loss injections",
  "GLP-1 medication",
  "GLP-1 agonist",
  "GLP-1 weight loss",
  "tirzepatide",
  "semaglutide",
  "Zepbound",
  "Mounjaro",
  "Wegovy",
  "Ozempic alternative",
  "obesity treatment",
  "BMI 30",
  "BMI 27",
  "prescription weight loss",
  "online pharmacy weight loss",
  "buy weight loss medication online",
  "Eli Lilly weight loss",
  "Lilly tirzepatide",
  "weekly weight loss injection",
  "weight loss pen",
  "weight loss subscription",
  "appetite suppressant",
  "diabetes type 2 weight loss",
  "metabolic health",
  "lose weight fast",
  "doctor reviewed weight loss",
  "telehealth weight loss",
  "compounded tirzepatide",
  "compounded semaglutide",
];

function setMeta(attr: "name" | "property", key: string, content: string) {
  if (!content) return;
  let el = document.querySelector(
    `meta[${attr}="${key}"][data-pel-seo="1"]`,
  ) as HTMLMetaElement | null;
  if (!el) {
    // Reuse a static tag if one already exists (e.g. from index.html) so we
    // don't end up with duplicates.
    el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    el.setAttribute("data-pel-seo", "1");
    document.head.appendChild(el);
  } else {
    el.setAttribute("data-pel-seo", "1");
  }
  el.setAttribute("content", content);
}

function setLink(rel: string, href: string) {
  if (!href) return;
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    el.setAttribute("data-pel-seo", "1");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export default function SEO({
  title,
  description,
  keywords,
  image,
  canonicalPath,
  type = "website",
  noIndex = false,
}: SEOProps) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${SITE_NAME}`
      : `${SITE_NAME} — Weight loss medication, delivered`;

    const desc =
      description ||
      "Pharmacist-reviewed Eli Lilly weight-loss medications including Zepbound (tirzepatide), Mounjaro, and other GLP-1 therapies. Online consultation, fast delivery, subscription savings.";

    const kwList = Array.isArray(keywords)
      ? keywords
      : keywords
        ? keywords.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
    const kw = Array.from(new Set([...kwList, ...WEIGHT_LOSS_KEYWORDS])).join(", ");

    const canonical = canonicalPath
      ? `${SITE_URL}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`
      : SITE_URL;

    const ogImage = image || `${SITE_URL}/og-default.png`;

    document.title = fullTitle;
    setMeta("name", "description", desc);
    setMeta("name", "keywords", kw);
    setMeta("name", "robots", noIndex ? "noindex,nofollow" : "index,follow,max-image-preview:large");
    setLink("canonical", canonical);

    // OpenGraph
    setMeta("property", "og:type", type);
    setMeta("property", "og:site_name", SITE_NAME);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:url", canonical);
    setMeta("property", "og:image", ogImage);
    setMeta("property", "og:locale", "en_US");

    // Twitter
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", desc);
    setMeta("name", "twitter:image", ogImage);
  }, [title, description, JSON.stringify(keywords), image, canonicalPath, type, noIndex]);

  return null;
}
