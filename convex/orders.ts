import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

const OrderStatus = v.union(
  v.literal("pending"),
  v.literal("awaiting_review"),
  v.literal("paid"),
  v.literal("fulfilled"),
  v.literal("cancelled"),
);

function pad(n: number, w = 6) {
  return n.toString().padStart(w, "0");
}

export const list = query({
  args: { status: v.optional(OrderStatus) },
  handler: async (ctx, { status }) => {
    const rows = status
      ? await ctx.db.query("orders").withIndex("by_status", (q) => q.eq("status", status)).collect()
      : await ctx.db.query("orders").collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const get = query({
  args: { id: v.id("orders") },
  handler: async (ctx, { id }) => {
    const o = await ctx.db.get(id);
    if (!o) return null;
    const product = await ctx.db.get(o.productId);
    const dosage = await ctx.db.get(o.dosageId);
    return { ...o, product, dosage };
  },
});

export const getByNumber = query({
  args: { orderNumber: v.string() },
  handler: async (ctx, { orderNumber }) => {
    const o = await ctx.db
      .query("orders")
      .withIndex("by_orderNumber", (q) => q.eq("orderNumber", orderNumber))
      .first();
    if (!o) return null;
    const product = await ctx.db.get(o.productId);
    const dosage = await ctx.db.get(o.dosageId);
    return { ...o, product, dosage };
  },
});

export const create = mutation({
  args: {
    userId: v.optional(v.id("users")),
    productId: v.id("products"),
    dosageId: v.id("dosages"),
    purchaseType: v.union(v.literal("one_time"), v.literal("subscription")),
    fullName: v.string(),
    dob: v.string(),
    phone: v.string(),
    email: v.optional(v.string()),
    hasPrescription: v.boolean(),
    prescriptionUrl: v.optional(v.string()),
    prescriptionFileName: v.optional(v.string()),
    prescriptionMime: v.optional(v.string()),
    prescriptionDoctor: v.optional(v.string()),
    prescriptionDate: v.optional(v.string()),
    medical: v.optional(v.object({
      condition: v.optional(v.string()),
      conditionDuration: v.optional(v.string()),
      usedBefore: v.optional(v.boolean()),
      existingConditions: v.optional(v.array(v.string())),
      currentMedications: v.optional(v.string()),
      allergies: v.optional(v.string()),
      pregnancyStatus: v.optional(v.string()),
      flagged: v.optional(v.boolean()),
      currentWeight: v.optional(v.string()),
      targetWeight: v.optional(v.string()),
      heightCmOrFt: v.optional(v.string()),
      weightGoalNotes: v.optional(v.string()),
      previousWeightLossAttempts: v.optional(v.string()),
      exerciseFrequency: v.optional(v.string()),
      dietaryRestrictions: v.optional(v.string()),
    })),
    confirmedInfoAccurate: v.boolean(),
    confirmedRisks: v.boolean(),
    confirmedCompliance: v.boolean(),
    address: v.string(),
    city: v.string(),
    region: v.optional(v.string()),
    postalCode: v.optional(v.string()),
    deliveryInstructions: v.optional(v.string()),
    currency: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    const dosage = await ctx.db.get(args.dosageId);
    if (!product || !dosage) throw new Error("Invalid product or dosage.");

    if (product.requiresPrescription && !args.hasPrescription) {
      throw new Error("This medication requires a valid prescription.");
    }

    const unit = args.purchaseType === "subscription"
      ? (dosage.subscriptionPrice ?? dosage.oneTimePrice)
      : dosage.oneTimePrice;

    // Simple incremental order number
    const all = await ctx.db.query("orders").collect();
    const orderNumber = `PEL-${pad(all.length + 1)}`;

    const needsReview =
      !args.hasPrescription || (args.medical?.flagged ?? false);

    const now = Date.now();
    const id = await ctx.db.insert("orders", {
      ...args,
      orderNumber,
      unitPrice: unit,
      totalAmount: unit,
      currency: args.currency ?? "USD",
      status: needsReview ? "awaiting_review" : "pending",
      createdAt: now,
      updatedAt: now,
    });

    // Fire-and-forget: notify the admin via email. Runs in a Node action so
    // nodemailer / SMTP can be used. Errors are swallowed inside the action
    // so a misconfigured SMTP server can never block checkout.
    await ctx.scheduler.runAfter(0, internal.email.sendNewOrderEmail, {
      orderId: id,
    });

    return { id, orderNumber };
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("orders"),
    status: OrderStatus,
    adminNotes: v.optional(v.string()),
    paymentInstructions: v.optional(v.string()),
  },
  handler: async (ctx, { id, status, adminNotes, paymentInstructions }) => {
    await ctx.db.patch(id, {
      status,
      ...(adminNotes !== undefined ? { adminNotes } : {}),
      ...(paymentInstructions !== undefined ? { paymentInstructions } : {}),
      updatedAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("orders") },
  handler: async (ctx, { id }) => await ctx.db.delete(id),
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("orders").collect();
    const by: Record<string, number> = {};
    let revenue = 0;
    for (const o of all) {
      by[o.status] = (by[o.status] ?? 0) + 1;
      if (o.status === "paid" || o.status === "fulfilled") revenue += o.totalAmount;
    }
    return { total: all.length, byStatus: by, revenueCents: revenue };
  },
});
