import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Pharmacy Eli Lilly — data model
 *
 * Every medication is dynamic. Admin creates a product, attaches one or more
 * dosage variants (each with its own price and optional subscription price),
 * and the public frontend renders a landing page from that data.
 */
export default defineSchema({
  products: defineTable({
    slug: v.string(),                    // URL slug, e.g. "zepbound"
    name: v.string(),                    // "Zepbound"
    generic: v.optional(v.string()),     // "tirzepatide"
    // Expanded to support tablet/capsule/nasal etc. Admin picks from dropdown.
    type: v.union(
      v.literal("injectable"),
      v.literal("tablet"),
      v.literal("capsule"),
      v.literal("oral_solution"),
      v.literal("nasal_spray"),
      v.literal("topical"),
    ),
    shortTagline: v.string(),            // used as fallback / card subtitle
    description: v.string(),             // long-form paragraph
    heroImage: v.optional(v.string()),   // legacy — kept for back-compat
    gallery: v.optional(v.array(v.string())),
    logoSvg: v.optional(v.string()),     // inline svg markup for brand mark
    accentColor: v.optional(v.string()), // e.g. "#A3E635" per-product accent
    heroBgColor: v.optional(v.string()), // navy overlay card color

    // --- Lilly-style hero (matches foundayo.lilly.com layout) ---
    heroBackgroundImage: v.optional(v.string()),      // full-bleed photo URL
    heroImagePosition: v.optional(v.string()),        // right|center|left — where subject sits
    heroOverlayOpacity: v.optional(v.number()),       // 0-100, dims photo
    heroEyebrow: v.optional(v.string()),              // "For adults with obesity..."
    heroKicker: v.optional(v.string()),               // "Now Approved:"
    heroHeadline: v.optional(v.string()),             // headline override (defaults to name + ™)
    heroTagline: v.optional(v.string()),              // "Proven to help lose weight..."
    heroTaglineFootnote: v.optional(v.string()),      // "*Along with a reduced-calorie diet..."
    trademark: v.optional(v.boolean()),               // show ™ next to name
    heroCtas: v.optional(v.array(v.object({
      label: v.string(),
      href: v.string(),
      style: v.string(),                              // primary|secondary|accent|ghost
    }))),

    // --- Persistent safety + indication bar (fixed at bottom of page) ---
    safetySummaryTitle: v.optional(v.string()),       // "SAFETY SUMMARY WITH WARNINGS FOR FOUNDAYO™"
    safetySummaryBody: v.optional(v.string()),        // long-form text, supports \n\n paragraphs
    indicationTitle: v.optional(v.string()),          // "INDICATION"
    indicationBody: v.optional(v.string()),

    // --- Highlights accordion section ---
    highlightsTitle: v.optional(v.string()),          // "Highlights about Foundayo"
    highlights: v.optional(v.array(v.object({
      question: v.string(),                           // "What is Foundayo?"
      answer: v.string(),                             // paragraphs, \n\n separated
      calloutTitle: v.optional(v.string()),           // "Select Safety Information"
      calloutBody: v.optional(v.string()),            // bold warning paragraph
      defaultOpen: v.optional(v.boolean()),
    }))),

    // --- Standalone "Select Safety Information" bold block (below accordion) ---
    selectSafetyTitle: v.optional(v.string()),
    selectSafetyBody: v.optional(v.string()),

    // Clinical (kept for product detail tabs)
    indications: v.optional(v.array(v.string())),
    benefits: v.optional(v.array(v.object({ title: v.string(), body: v.string(), icon: v.optional(v.string()) }))),
    howItWorks: v.optional(v.string()),
    sideEffects: v.optional(v.array(v.string())),
    warnings: v.optional(v.string()),
    importantSafety: v.optional(v.string()),

    // Rules
    requiresPrescription: v.boolean(),
    allowSubscription: v.boolean(),      // if true, dosages may carry subscriptionPrice
    subscriptionSavingsPct: v.optional(v.number()), // display only, e.g. 15

    // SEO
    metaTitle: v.optional(v.string()),
    metaDescription: v.optional(v.string()),

    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_active", ["isActive"]),

  dosages: defineTable({
    productId: v.id("products"),
    label: v.string(),             // "2.5 mg", "10 tablets x 5 mg"
    strength: v.optional(v.string()), // "2.5 mg"
    form: v.optional(v.string()),  // "Single-dose pen", "Tablet"
    quantity: v.optional(v.string()), // "4 pens / 1 month"
    oneTimePrice: v.number(),      // cents
    subscriptionPrice: v.optional(v.number()), // cents, per recurring cycle
    cycleLabel: v.optional(v.string()), // "Every 4 weeks"
    inStock: v.boolean(),
    sortOrder: v.number(),
  }).index("by_product", ["productId"]),

  /**
   * End-customers who can sign in to view their order history.
   * Password stored as { salt, hash } using SHA-256. Email is the unique key.
   */
  users: defineTable({
    email: v.string(),
    passwordSalt: v.string(),
    passwordHash: v.string(),
    fullName: v.string(),
    phone: v.optional(v.string()),
    dob: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_email", ["email"]),

  orders: defineTable({
    orderNumber: v.string(),       // e.g. "PEL-000123"
    userId: v.optional(v.id("users")), // attached if customer was signed in
    productId: v.id("products"),
    dosageId: v.id("dosages"),
    purchaseType: v.union(v.literal("one_time"), v.literal("subscription")),

    // Customer
    fullName: v.string(),
    dob: v.string(),               // ISO date
    phone: v.string(),
    email: v.optional(v.string()),

    // Prescription path
    hasPrescription: v.boolean(),
    prescriptionUrl: v.optional(v.string()),
    prescriptionFileName: v.optional(v.string()),
    prescriptionMime: v.optional(v.string()),
    prescriptionDoctor: v.optional(v.string()),
    prescriptionDate: v.optional(v.string()),

    // Medical questionnaire (if no prescription)
    medical: v.optional(v.object({
      condition: v.optional(v.string()),
      conditionDuration: v.optional(v.string()),
      usedBefore: v.optional(v.boolean()),
      existingConditions: v.optional(v.array(v.string())),
      currentMedications: v.optional(v.string()),
      allergies: v.optional(v.string()),
      pregnancyStatus: v.optional(v.string()),
      flagged: v.optional(v.boolean()),
      // Weight-loss specific (used for GLP-1s, Zepbound, Tirzepatide etc.)
      currentWeight: v.optional(v.string()),     // "210 lb" / "95 kg"
      targetWeight: v.optional(v.string()),
      heightCmOrFt: v.optional(v.string()),       // "5'10\"" or "178 cm"
      weightGoalNotes: v.optional(v.string()),    // free text
      previousWeightLossAttempts: v.optional(v.string()),
      exerciseFrequency: v.optional(v.string()),  // "0-1 / week" etc.
      dietaryRestrictions: v.optional(v.string()),
    })),

    // Safety confirmations
    confirmedInfoAccurate: v.boolean(),
    confirmedRisks: v.boolean(),
    confirmedCompliance: v.boolean(),

    // Delivery
    address: v.string(),
    city: v.string(),
    region: v.optional(v.string()),
    postalCode: v.optional(v.string()),
    deliveryInstructions: v.optional(v.string()),

    // Money (snapshot at order time)
    unitPrice: v.number(),
    totalAmount: v.number(),
    currency: v.string(),

    // Workflow
    status: v.union(
      v.literal("pending"),
      v.literal("awaiting_review"),
      v.literal("paid"),
      v.literal("fulfilled"),
      v.literal("cancelled"),
    ),
    adminNotes: v.optional(v.string()),
    paymentInstructions: v.optional(v.string()),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_orderNumber", ["orderNumber"])
    .index("by_user", ["userId"]),

  settings: defineTable({
    key: v.string(),               // "smtp", "site", "payment_instructions"
    value: v.any(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  /**
   * CMS-style pages — admins manage hero images/copy and stackable content
   * sections without touching code. Each page has a stable `key` (e.g. "home",
   * "about", "contact") which the public site reads by.
   */
  pages: defineTable({
    key: v.string(),                          // "home" | "about" | "contact" | custom
    title: v.string(),                        // admin-facing label
    isPublished: v.boolean(),

    // Hero band
    heroImage: v.optional(v.string()),        // full-bleed photo URL
    heroImagePosition: v.optional(v.string()),// right | center | left
    heroOverlayOpacity: v.optional(v.number()),
    heroBgColor: v.optional(v.string()),      // e.g. #1E2A4A
    heroAccentColor: v.optional(v.string()),  // e.g. #A3E635
    heroEyebrow: v.optional(v.string()),
    heroKicker: v.optional(v.string()),
    heroHeadline: v.optional(v.string()),
    heroSubheadline: v.optional(v.string()),
    heroFootnote: v.optional(v.string()),
    heroCtas: v.optional(v.array(v.object({
      label: v.string(),
      href: v.string(),
      style: v.string(),                      // primary | secondary | accent | ghost
    }))),

    // Freeform content blocks rendered in order
    sections: v.optional(v.array(v.object({
      kind: v.string(),                       // "text" | "features" | "image" | "gallery" | "cta"
      eyebrow: v.optional(v.string()),
      title: v.optional(v.string()),
      body: v.optional(v.string()),           // paragraph text, \n\n separated
      image: v.optional(v.string()),
      images: v.optional(v.array(v.string())),// gallery URLs
      items: v.optional(v.array(v.object({
        title: v.string(),
        body: v.optional(v.string()),
        icon: v.optional(v.string()),
      }))),
      ctaLabel: v.optional(v.string()),
      ctaHref: v.optional(v.string()),
    }))),

    // SEO
    metaTitle: v.optional(v.string()),
    metaDescription: v.optional(v.string()),

    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),
});
