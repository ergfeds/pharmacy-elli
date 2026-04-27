import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ---------- Shared validators ----------

const ctaValidator = v.object({
  label: v.string(),
  href: v.string(),
  style: v.string(),
});

const sectionItemValidator = v.object({
  title: v.string(),
  body: v.optional(v.string()),
  icon: v.optional(v.string()),
});

const sectionValidator = v.object({
  kind: v.string(),
  eyebrow: v.optional(v.string()),
  title: v.optional(v.string()),
  body: v.optional(v.string()),
  image: v.optional(v.string()),
  items: v.optional(v.array(sectionItemValidator)),
  ctaLabel: v.optional(v.string()),
  ctaHref: v.optional(v.string()),
});

const pageFields = {
  key: v.string(),
  title: v.string(),
  isPublished: v.boolean(),

  heroImage: v.optional(v.string()),
  heroImagePosition: v.optional(v.string()),
  heroOverlayOpacity: v.optional(v.number()),
  heroBgColor: v.optional(v.string()),
  heroAccentColor: v.optional(v.string()),
  heroEyebrow: v.optional(v.string()),
  heroKicker: v.optional(v.string()),
  heroHeadline: v.optional(v.string()),
  heroSubheadline: v.optional(v.string()),
  heroFootnote: v.optional(v.string()),
  heroCtas: v.optional(v.array(ctaValidator)),

  sections: v.optional(v.array(sectionValidator)),

  metaTitle: v.optional(v.string()),
  metaDescription: v.optional(v.string()),
};

// ---------- Queries ----------

export const list = query({
  args: {},
  handler: async (ctx) => {
    const pages = await ctx.db.query("pages").collect();
    return pages.sort((a, b) => a.title.localeCompare(b.title));
  },
});

export const getByKey = query({
  args: { key: v.string() },
  handler: async (ctx, { key }) => {
    return await ctx.db
      .query("pages")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
  },
});

export const getById = query({
  args: { id: v.id("pages") },
  handler: async (ctx, { id }) => await ctx.db.get(id),
});

// ---------- Mutations ----------

export const create = mutation({
  args: pageFields,
  handler: async (ctx, args) => {
    // Enforce unique key
    const existing = await ctx.db
      .query("pages")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();
    if (existing) throw new Error(`Page with key "${args.key}" already exists`);
    const now = Date.now();
    return await ctx.db.insert("pages", { ...args, createdAt: now, updatedAt: now });
  },
});

export const update = mutation({
  args: { id: v.id("pages"), ...pageFields },
  handler: async (ctx, { id, ...patch }) => {
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Page not found");
    // If key changed, ensure uniqueness
    if (patch.key !== existing.key) {
      const clash = await ctx.db
        .query("pages")
        .withIndex("by_key", (q) => q.eq("key", patch.key))
        .unique();
      if (clash) throw new Error(`Another page already uses key "${patch.key}"`);
    }
    await ctx.db.patch(id, { ...patch, updatedAt: Date.now() });
    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("pages") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});
