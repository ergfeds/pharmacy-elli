import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const productTypeValidator = v.union(
  v.literal("injectable"),
  v.literal("tablet"),
  v.literal("capsule"),
  v.literal("oral_solution"),
  v.literal("nasal_spray"),
  v.literal("topical"),
);

const heroCtaValidator = v.array(v.object({
  label: v.string(),
  href: v.string(),
  style: v.string(),
}));

const highlightValidator = v.array(v.object({
  question: v.string(),
  answer: v.string(),
  calloutTitle: v.optional(v.string()),
  calloutBody: v.optional(v.string()),
  defaultOpen: v.optional(v.boolean()),
}));

const benefitsValidator = v.array(v.object({
  title: v.string(),
  body: v.string(),
  icon: v.optional(v.string()),
}));

export const list = query({
  args: { activeOnly: v.optional(v.boolean()) },
  handler: async (ctx, { activeOnly }) => {
    const all = await ctx.db.query("products").collect();
    const filtered = activeOnly ? all.filter((p) => p.isActive) : all;
    return filtered.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const product = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .first();
    if (!product) return null;
    const dosages = await ctx.db
      .query("dosages")
      .withIndex("by_product", (q) => q.eq("productId", product._id))
      .collect();
    return { ...product, dosages: dosages.sort((a, b) => a.sortOrder - b.sortOrder) };
  },
});

export const getById = query({
  args: { id: v.id("products") },
  handler: async (ctx, { id }) => {
    const product = await ctx.db.get(id);
    if (!product) return null;
    const dosages = await ctx.db
      .query("dosages")
      .withIndex("by_product", (q) => q.eq("productId", id))
      .collect();
    return { ...product, dosages: dosages.sort((a, b) => a.sortOrder - b.sortOrder) };
  },
});

export const create = mutation({
  args: {
    slug: v.string(),
    name: v.string(),
    generic: v.optional(v.string()),
    type: productTypeValidator,
    shortTagline: v.string(),
    description: v.string(),
    heroImage: v.optional(v.string()),
    gallery: v.optional(v.array(v.string())),
    logoSvg: v.optional(v.string()),
    accentColor: v.optional(v.string()),
    heroBgColor: v.optional(v.string()),
    heroBackgroundImage: v.optional(v.string()),
    heroImagePosition: v.optional(v.string()),
    heroOverlayOpacity: v.optional(v.number()),
    heroEyebrow: v.optional(v.string()),
    heroKicker: v.optional(v.string()),
    heroHeadline: v.optional(v.string()),
    heroTagline: v.optional(v.string()),
    heroTaglineFootnote: v.optional(v.string()),
    trademark: v.optional(v.boolean()),
    heroCtas: v.optional(heroCtaValidator),
    safetySummaryTitle: v.optional(v.string()),
    safetySummaryBody: v.optional(v.string()),
    indicationTitle: v.optional(v.string()),
    indicationBody: v.optional(v.string()),
    highlightsTitle: v.optional(v.string()),
    highlights: v.optional(highlightValidator),
    selectSafetyTitle: v.optional(v.string()),
    selectSafetyBody: v.optional(v.string()),
    indications: v.optional(v.array(v.string())),
    benefits: v.optional(benefitsValidator),
    howItWorks: v.optional(v.string()),
    sideEffects: v.optional(v.array(v.string())),
    warnings: v.optional(v.string()),
    importantSafety: v.optional(v.string()),
    requiresPrescription: v.boolean(),
    allowSubscription: v.boolean(),
    subscriptionSavingsPct: v.optional(v.number()),
    metaTitle: v.optional(v.string()),
    metaDescription: v.optional(v.string()),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    if (existing) throw new Error(`Product with slug "${args.slug}" already exists.`);
    const now = Date.now();
    return await ctx.db.insert("products", { ...args, createdAt: now, updatedAt: now });
  },
});

export const update = mutation({
  args: {
    id: v.id("products"),
    patch: v.object({
      slug: v.optional(v.string()),
      name: v.optional(v.string()),
      generic: v.optional(v.string()),
      type: v.optional(productTypeValidator),
      shortTagline: v.optional(v.string()),
      description: v.optional(v.string()),
      heroImage: v.optional(v.string()),
      gallery: v.optional(v.array(v.string())),
      logoSvg: v.optional(v.string()),
      accentColor: v.optional(v.string()),
      heroBgColor: v.optional(v.string()),
      heroBackgroundImage: v.optional(v.string()),
      heroImagePosition: v.optional(v.string()),
      heroOverlayOpacity: v.optional(v.number()),
      heroEyebrow: v.optional(v.string()),
      heroKicker: v.optional(v.string()),
      heroHeadline: v.optional(v.string()),
      heroTagline: v.optional(v.string()),
      heroTaglineFootnote: v.optional(v.string()),
      trademark: v.optional(v.boolean()),
      heroCtas: v.optional(heroCtaValidator),
      safetySummaryTitle: v.optional(v.string()),
      safetySummaryBody: v.optional(v.string()),
      indicationTitle: v.optional(v.string()),
      indicationBody: v.optional(v.string()),
      highlightsTitle: v.optional(v.string()),
      highlights: v.optional(highlightValidator),
      selectSafetyTitle: v.optional(v.string()),
      selectSafetyBody: v.optional(v.string()),
      indications: v.optional(v.array(v.string())),
      benefits: v.optional(benefitsValidator),
      howItWorks: v.optional(v.string()),
      sideEffects: v.optional(v.array(v.string())),
      warnings: v.optional(v.string()),
      importantSafety: v.optional(v.string()),
      requiresPrescription: v.optional(v.boolean()),
      allowSubscription: v.optional(v.boolean()),
      subscriptionSavingsPct: v.optional(v.number()),
      metaTitle: v.optional(v.string()),
      metaDescription: v.optional(v.string()),
      isActive: v.optional(v.boolean()),
    }),
  },
  handler: async (ctx, { id, patch }) => {
    await ctx.db.patch(id, { ...patch, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: { id: v.id("products") },
  handler: async (ctx, { id }) => {
    const dosages = await ctx.db
      .query("dosages")
      .withIndex("by_product", (q) => q.eq("productId", id))
      .collect();
    for (const d of dosages) await ctx.db.delete(d._id);
    await ctx.db.delete(id);
  },
});
