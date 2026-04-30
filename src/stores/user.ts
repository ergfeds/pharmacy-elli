import { create } from "zustand";
import { persist } from "zustand/middleware";

export type StoredUser = {
  _id: string;
  email: string;
  fullName: string;
  phone?: string;
  dob?: string;
};

type UserState = {
  user: StoredUser | null;
  setUser: (u: StoredUser | null) => void;
  signOut: () => void;
};

/**
 * Customer auth state. The userId is the source of truth — full profile is
 * re-fetched via `api.users.me` on demand. Persisted to localStorage so the
 * browser session survives reloads.
 */
export const useUser = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (u) => set({ user: u }),
      signOut: () => set({ user: null }),
    }),
    { name: "pel-user-v1" },
  ),
);
