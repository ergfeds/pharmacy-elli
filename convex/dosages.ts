import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listForProduct = query({
  args: { productId: v.id("products") },
  handler: async (ctx, { productId }) => {
    const rows = await ctx.db
      .query("dosages")
      .withIndex("by_product", (q) => q.eq("productId", productId))
      .collect();
    return rows.sort((a, b) => a.sortOrder - b.sortOrder);
  },
});

export const create = mutation({
  args: {
    productId: v.id("products"),
    label: v.string(),
    strength: v.optional(v.string()),
    form: v.optional(v.string()),
    quantity: v.optional(v.string()),
    oneTimePrice: v.number(),
    subscriptionPrice: v.optional(v.number()),
    cycleLabel: v.optional(v.string()),
    inStock: v.boolean(),
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => await ctx.db.insert("dosages", args),
});

export const update = mutation({
  args: {
    id: v.id("dosages"),
    patch: v.object({
      label: v.optional(v.string()),
      strength: v.optional(v.string()),
      form: v.optional(v.string()),
      quantity: v.optional(v.string()),
      oneTimePrice: v.optional(v.number()),
      subscriptionPrice: v.optional(v.number()),
      cycleLabel: v.optional(v.string()),
      inStock: v.optional(v.boolean()),
      sortOrder: v.optional(v.number()),
    }),
  },
  handler: async (ctx, { id, patch }) => await ctx.db.patch(id, patch),
});

export const remove = mutation({
  args: { id: v.id("dosages") },
  handler: async (ctx, { id }) => await ctx.db.delete(id),
});
