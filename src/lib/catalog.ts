/**
 * Catalog enums — single source of truth for admin dropdowns and public labels.
 * All admin form selects pull from here so data stays consistent.
 */

export const PRODUCT_TYPES = [
  { value: "injectable", label: "Injectable" },
  { value: "tablet", label: "Tablet" },
  { value: "capsule", label: "Capsule" },
  { value: "oral_solution", label: "Oral solution" },
  { value: "nasal_spray", label: "Nasal spray" },
  { value: "topical", label: "Topical" },
] as const;

export type ProductType = (typeof PRODUCT_TYPES)[number]["value"];

export const DOSAGE_FORMS = [
  { value: "prefilled_pen", label: "Prefilled pen" },
  { value: "single_dose_pen", label: "Single-dose pen" },
  { value: "vial", label: "Vial" },
  { value: "tablet", label: "Tablet" },
  { value: "capsule", label: "Capsule" },
  { value: "oral_solution", label: "Oral solution" },
  { value: "nasal_spray", label: "Nasal spray" },
  { value: "topical_cream", label: "Topical cream" },
] as const;

export const CYCLE_OPTIONS = [
  { value: "Weekly", label: "Weekly" },
  { value: "Every 2 weeks", label: "Every 2 weeks" },
  { value: "Every 4 weeks", label: "Every 4 weeks" },
  { value: "Monthly", label: "Monthly" },
  { value: "Every 2 months", label: "Every 2 months" },
  { value: "Every 3 months", label: "Every 3 months" },
  { value: "Every 6 months", label: "Every 6 months" },
] as const;

export const CTA_STYLES = [
  { value: "primary", label: "Primary — filled white on navy" },
  { value: "secondary", label: "Secondary — outlined on navy" },
  { value: "accent", label: "Accent — brand accent color" },
  { value: "ghost", label: "Ghost — text only" },
] as const;

export type CtaStyle = (typeof CTA_STYLES)[number]["value"];

export const HERO_IMAGE_POSITIONS = [
  { value: "right", label: "Subject on the right" },
  { value: "center", label: "Subject centered" },
  { value: "left", label: "Subject on the left" },
] as const;

export const PREGNANCY_OPTIONS = [
  { value: "not_applicable", label: "Not applicable" },
  { value: "not_pregnant", label: "Not pregnant" },
  { value: "pregnant", label: "Pregnant" },
  { value: "breastfeeding", label: "Breastfeeding" },
  { value: "planning", label: "Planning pregnancy" },
] as const;

/** Curated brand palette the admin can pick for hero / accent. Hex values. */
export const BRAND_PALETTE = [
  { name: "Pharmacy Burgundy", value: "#4A1620" },
  { name: "Deep Burgundy", value: "#2A0B12" },
  { name: "Royal Blue", value: "#2F3FAA" },
  { name: "Midnight Violet", value: "#2D1B3E" },
  { name: "Forest", value: "#0F2A3A" },
  { name: "Ocean", value: "#0A3D62" },
  { name: "Plum", value: "#4A1D5C" },
  { name: "Charcoal", value: "#1F2937" },
] as const;

export const ACCENT_PALETTE = [
  { name: "Soft Red", value: "#FCA5A5" },
  { name: "Crimson", value: "#DC2626" },
  { name: "Rose", value: "#FB7185" },
  { name: "Coral", value: "#F97066" },
  { name: "Amber", value: "#FBBF24" },
  { name: "Cream", value: "#FFE4E6" },
  { name: "White", value: "#FFFFFF" },
  { name: "Pink", value: "#F472B6" },
] as const;

/** Common severe contraindications that trigger order review when self-declared. */
export const RISKY_CONDITIONS = [
  "Medullary thyroid cancer (MTC)",
  "Multiple Endocrine Neoplasia syndrome type 2 (MEN 2)",
  "Pancreatitis (history of)",
  "Severe gastrointestinal disease",
  "Pregnancy",
  "Breastfeeding",
];

export const COMMON_CONDITIONS = [
  "Type 2 diabetes",
  "Obesity",
  "High blood pressure",
  "High cholesterol",
  "Heart disease",
  "Kidney disease",
  "Liver disease",
  "Thyroid disease",
  ...RISKY_CONDITIONS,
];

/** ---------------- Pages (CMS) ---------------- */

/** Stable keys reserved for built-in pages the public site reads directly. */
export const RESERVED_PAGE_KEYS = ["home", "about", "contact"] as const;

export const PAGE_SECTION_KINDS = [
  { value: "text", label: "Text — eyebrow, title, paragraph" },
  { value: "features", label: "Feature grid — icon cards" },
  { value: "image", label: "Image with caption" },
  { value: "gallery", label: "Photo gallery — grid of images" },
  { value: "cta", label: "Call-to-action band" },
] as const;

export type PageSectionKind = (typeof PAGE_SECTION_KINDS)[number]["value"];

export const FEATURE_ICONS = [
  { value: "shield", label: "Shield — trust / safety" },
  { value: "sparkles", label: "Sparkles — quality / premium" },
  { value: "truck", label: "Truck — delivery" },
  { value: "stethoscope", label: "Stethoscope — clinical care" },
  { value: "heart", label: "Heart — care" },
  { value: "clock", label: "Clock — time / speed" },
  { value: "pill", label: "Pill — medication" },
  { value: "phone", label: "Phone — support" },
] as const;

/** Helpers */
export const productTypeLabel = (v?: string) =>
  PRODUCT_TYPES.find((t) => t.value === v)?.label ?? v ?? "";

export const dosageFormLabel = (v?: string) =>
  DOSAGE_FORMS.find((f) => f.value === v)?.label ?? v ?? "";

export const dosageFormTypeLabel = (v?: string) => {
  switch (v) {
    case "prefilled_pen":
    case "single_dose_pen":
    case "vial":
      return "Injectable";
    case "tablet":
      return "Tablet";
    case "capsule":
      return "Capsule";
    case "oral_solution":
      return "Oral solution";
    case "nasal_spray":
      return "Nasal spray";
    case "topical_cream":
      return "Topical";
    default:
      return "";
  }
};

export const productFormSummary = (product: { type?: string; dosages?: { form?: string }[] }) => {
  const labels = [
    productTypeLabel(product.type),
    ...(product.dosages ?? []).map((d) => dosageFormTypeLabel(d.form)),
  ].filter(Boolean);
  return Array.from(new Set(labels)).join(" + ");
};

export const productTypeNoun = (v?: string) => {
  switch (v) {
    case "injectable":
      return "injectable medication";
    case "tablet":
      return "tablet medication";
    case "capsule":
      return "capsule medication";
    case "oral_solution":
      return "oral solution";
    case "nasal_spray":
      return "nasal spray";
    case "topical":
      return "topical medication";
    default:
      return "medication";
  }
};

export const productActionVerb = (v?: string) => {
  switch (v) {
    case "injectable":
      return "use";
    case "tablet":
    case "capsule":
    case "oral_solution":
      return "take";
    case "nasal_spray":
      return "use";
    case "topical":
      return "apply";
    default:
      return "use";
  }
};

export const productSelectionTitle = (v?: string) => {
  switch (v) {
    case "injectable":
      return "Choose your dose.";
    case "tablet":
    case "capsule":
      return "Choose your strength.";
    case "oral_solution":
      return "Choose your concentration.";
    case "nasal_spray":
      return "Choose your spray strength.";
    case "topical":
      return "Choose your topical strength.";
    default:
      return "Choose your option.";
  }
};

/** Money helpers: admin UI works in dollars, DB stores cents. */
export const dollarsToCents = (d: number | string) => {
  const n = typeof d === "string" ? parseFloat(d) : d;
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
};

export const centsToDollars = (c?: number) =>
  typeof c === "number" ? (c / 100).toFixed(2) : "";
