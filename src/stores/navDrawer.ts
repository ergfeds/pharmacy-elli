import { create } from "zustand";

/**
 * Global state for the slide-in navigation drawer.
 *
 * Lifted out of `Navbar` so any component on the page (e.g. the homepage
 * "Shop medications" hero CTA) can open the drawer to reveal the live
 * product list pulled from the database.
 */
type NavDrawerState = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
};

export const useNavDrawer = create<NavDrawerState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
  toggle: () => set((s) => ({ open: !s.open })),
}));
