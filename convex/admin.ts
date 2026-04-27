import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Admin password — stored as { salt, hash } under the `admin_password` key in
 * the `settings` table. The plaintext password is never persisted.
 *
 * On a fresh install no password row exists. The first call to `setPassword`
 * (with currentPw === "" or the env fallback "admin") seeds the record. After
 * that, changing the password requires the current one.
 */
const PW_KEY = "admin_password";
const ENV_FALLBACK = "admin";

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

async function readRecord(ctx: any) {
  const row = await ctx.db
    .query("settings")
    .withIndex("by_key", (q: any) => q.eq("key", PW_KEY))
    .first();
  return row;
}

/** Public: whether a custom admin password has been set in the DB. */
export const status = query({
  args: {},
  handler: async (ctx) => {
    const row = await readRecord(ctx);
    return { hasPassword: !!row?.value?.hash };
  },
});

/**
 * Verify a candidate password. Returns `true` when:
 * - A DB password is set and the hash matches, OR
 * - No DB password is set and the candidate matches the env fallback "admin".
 *
 * Implemented as a mutation so the client can invoke it imperatively without
 * leaking the candidate via reactive query subscriptions.
 */
export const verify = mutation({
  args: { password: v.string() },
  handler: async (ctx, { password }) => {
    const row = await readRecord(ctx);
    const stored = row?.value as { salt?: string; hash?: string } | undefined;
    if (stored?.hash && stored?.salt) {
      const candidate = await sha256Hex(stored.salt + ":" + password);
      return candidate === stored.hash;
    }
    return password === ENV_FALLBACK;
  },
});

/**
 * Change (or initially set) the admin password. When a password already
 * exists in the DB, `currentPassword` must match it. When no DB password
 * exists yet, `currentPassword` must match the env fallback "admin".
 */
export const setPassword = mutation({
  args: {
    currentPassword: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, { currentPassword, newPassword }) => {
    if (newPassword.length < 6) {
      throw new Error("New password must be at least 6 characters.");
    }

    const row = await readRecord(ctx);
    const stored = row?.value as { salt?: string; hash?: string } | undefined;

    if (stored?.hash && stored?.salt) {
      const candidate = await sha256Hex(stored.salt + ":" + currentPassword);
      if (candidate !== stored.hash) {
        throw new Error("Current password is incorrect.");
      }
    } else if (currentPassword !== ENV_FALLBACK) {
      throw new Error("Current password is incorrect.");
    }

    const salt = randomSalt();
    const hash = await sha256Hex(salt + ":" + newPassword);
    const now = Date.now();
    if (row) {
      await ctx.db.patch(row._id, { value: { salt, hash }, updatedAt: now });
    } else {
      await ctx.db.insert("settings", {
        key: PW_KEY,
        value: { salt, hash },
        updatedAt: now,
      });
    }
    return { ok: true };
  },
});
