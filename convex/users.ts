import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Customer accounts. Passwords are stored as salted SHA-256 hashes; the
 * plaintext is never persisted. Sessions are tracked client-side by storing
 * the returned userId in localStorage (Zustand store), so this module exposes
 * imperative `signup` / `signin` mutations and a `me` / `myOrders` query.
 */

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function randomSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function normEmail(e: string) {
  return e.trim().toLowerCase();
}

function publicUser(row: any) {
  if (!row) return null;
  return {
    _id: row._id,
    email: row.email,
    fullName: row.fullName,
    phone: row.phone ?? "",
    dob: row.dob ?? "",
    createdAt: row.createdAt,
  };
}

export const signup = mutation({
  args: {
    email: v.string(),
    password: v.string(),
    fullName: v.string(),
    phone: v.optional(v.string()),
    dob: v.optional(v.string()),
  },
  handler: async (ctx, { email, password, fullName, phone, dob }) => {
    const e = normEmail(email);
    if (!e || !e.includes("@")) throw new Error("Please enter a valid email.");
    if (password.length < 6) throw new Error("Password must be at least 6 characters.");
    if (!fullName.trim()) throw new Error("Please enter your full name.");

    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", e))
      .first();
    if (existing) throw new Error("An account with that email already exists.");

    const salt = randomSalt();
    const hash = await sha256Hex(salt + ":" + password);
    const now = Date.now();
    const id = await ctx.db.insert("users", {
      email: e,
      passwordSalt: salt,
      passwordHash: hash,
      fullName: fullName.trim(),
      phone: phone?.trim() || undefined,
      dob: dob?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    });
    const row = await ctx.db.get(id);
    return publicUser(row);
  },
});

export const signin = mutation({
  args: { email: v.string(), password: v.string() },
  handler: async (ctx, { email, password }) => {
    const e = normEmail(email);
    const row = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", e))
      .first();
    if (!row) throw new Error("Invalid email or password.");
    const candidate = await sha256Hex(row.passwordSalt + ":" + password);
    if (candidate !== row.passwordHash) throw new Error("Invalid email or password.");
    return publicUser(row);
  },
});

export const me = query({
  args: { id: v.optional(v.id("users")) },
  handler: async (ctx, { id }) => {
    if (!id) return null;
    const row = await ctx.db.get(id);
    return publicUser(row);
  },
});

export const updateProfile = mutation({
  args: {
    id: v.id("users"),
    fullName: v.optional(v.string()),
    phone: v.optional(v.string()),
    dob: v.optional(v.string()),
  },
  handler: async (ctx, { id, fullName, phone, dob }) => {
    const row = await ctx.db.get(id);
    if (!row) throw new Error("Account not found.");
    const patch: any = { updatedAt: Date.now() };
    if (fullName !== undefined) patch.fullName = fullName.trim();
    if (phone !== undefined) patch.phone = phone.trim() || undefined;
    if (dob !== undefined) patch.dob = dob.trim() || undefined;
    await ctx.db.patch(id, patch);
    const updated = await ctx.db.get(id);
    return publicUser(updated);
  },
});

export const changePassword = mutation({
  args: { id: v.id("users"), currentPassword: v.string(), newPassword: v.string() },
  handler: async (ctx, { id, currentPassword, newPassword }) => {
    if (newPassword.length < 6) throw new Error("New password must be at least 6 characters.");
    const row = await ctx.db.get(id);
    if (!row) throw new Error("Account not found.");
    const candidate = await sha256Hex(row.passwordSalt + ":" + currentPassword);
    if (candidate !== row.passwordHash) throw new Error("Current password is incorrect.");
    const salt = randomSalt();
    const hash = await sha256Hex(salt + ":" + newPassword);
    await ctx.db.patch(id, { passwordSalt: salt, passwordHash: hash, updatedAt: Date.now() });
    return { ok: true };
  },
});

export const myOrders = query({
  args: { userId: v.optional(v.id("users")) },
  handler: async (ctx, { userId }) => {
    if (!userId) return [];
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
    return Promise.all(
      orders.map(async (o) => {
        const product = await ctx.db.get(o.productId);
        const dosage = await ctx.db.get(o.dosageId);
        return {
          ...o,
          productName: product?.name ?? "Medication",
          productSlug: product?.slug ?? "",
          dosageLabel: dosage?.label ?? "",
        };
      }),
    );
  },
});
