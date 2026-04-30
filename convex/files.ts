import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * File storage helpers used for customer prescription uploads.
 *
 * The browser flow is:
 *   1) Client calls `generateUploadUrl` → gets a one-shot signed URL.
 *   2) Client POSTs the File body directly to that URL → Convex returns a
 *      `{ storageId }` JSON response.
 *   3) Client calls `getUrl({ storageId })` to resolve a permanent, publicly
 *      reachable HTTPS URL that we save on the order. Admins can open that URL
 *      from anywhere (unlike `blob:` URLs which only work in the original tab).
 */

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const getUrl = query({
  args: { storageId: v.string() },
  handler: async (ctx, { storageId }) => {
    return await ctx.storage.getUrl(storageId as any);
  },
});
