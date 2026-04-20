import { create } from "zustand";

export interface SessionLocation {
  venueId: string;
  venueName: string;
  area: string;
  checkedInAt: number;
}

interface SessionStore {
  location: SessionLocation | null;
  setLocation: (loc: SessionLocation | null) => void;
}

/**
 * Cross-tab session bridge. The Circuit writes here on check-in,
 * The Lab reads here to tag the writing session metadata.
 */
export const useSessionLocation = create<SessionStore>((set) => ({
  location: null,
  setLocation: (location) => set({ location }),
}));
