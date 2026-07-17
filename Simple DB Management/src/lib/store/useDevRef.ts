import { create } from "zustand";

/**
 * Dev Reference mode — a global toggle that reveals, on every module screen,
 * its mapping to the legacy Tally/Smart Insure form(s) and the v2 rebuild
 * schema table(s). Turns the running prototype into a navigable spec for the
 * outsourced dev shop. Off by default; zero impact on the normal demo.
 */
interface DevRefState {
  enabled: boolean;
  toggle: () => void;
}

export const useDevRef = create<DevRefState>((set) => ({
  enabled: false,
  toggle: () => set((s) => ({ enabled: !s.enabled })),
}));
