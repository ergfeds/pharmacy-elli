import { create } from "zustand";
import { persist } from "zustand/middleware";

type AdminState = {
  authed: boolean;
  setAuthed: (v: boolean) => void;
  logout: () => void;
};

/**
 * Auth state for the admin panel. The password itself is verified server-side
 * via `convex/admin.ts` (DB-backed, hashed). This store only tracks whether
 * the current browser is signed in.
 */
export const useAdmin = create<AdminState>()(
  persist(
    (set) => ({
      authed: false,
      setAuthed: (v) => set({ authed: v }),
      logout: () => set({ authed: false }),
    }),
    { name: "pel-admin-v1" },
  ),
);
