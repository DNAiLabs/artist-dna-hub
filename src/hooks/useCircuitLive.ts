import { create } from "zustand";
import type { Coords } from "@/hooks/useGeolocation";

export interface LivePulse {
  id: string;
  /** Display handle (anonymized for other users). */
  handle: string;
  coords: Coords;
  venueId?: string;
  venueName?: string;
  checkedInAt: number;
}

export interface CipherBlast {
  id: string;
  handle: string;
  coords: Coords;
  area: string;
  note: string;
  blastedAt: number;
  /** epoch ms — pulses for 4 hours after blast. */
  expiresAt: number;
}

interface CircuitLiveStore {
  pulses: LivePulse[];
  ciphers: CipherBlast[];
  addPulse: (p: LivePulse) => void;
  removePulse: (id: string) => void;
  blastCipher: (c: Omit<CipherBlast, "id" | "blastedAt" | "expiresAt">) => CipherBlast;
  prune: () => void;
}

const FOUR_HOURS = 4 * 60 * 60 * 1000;

/**
 * Cross-user community layer (mocked in-memory).
 * - pulses: who is currently "Checked-in" tonight (blue pulses on map)
 * - ciphers: red blasts that live for 4 hours
 *
 * Seeded with a few synthetic Valley-area users so the map feels alive
 * out of the gate. Replace with realtime channel later — UI is decoupled.
 */
const SEED_PULSES: LivePulse[] = [
  {
    id: "seed-1",
    handle: "@nova",
    coords: { lat: 34.1684, lng: -118.3766 }, // Kulak's
    venueId: "kulaks-woodshed",
    venueName: "Kulak's Woodshed",
    checkedInAt: Date.now() - 1000 * 60 * 18,
  },
  {
    id: "seed-2",
    handle: "@kairo",
    coords: { lat: 34.1716, lng: -118.5526 }, // Float
    venueId: "float-studios",
    venueName: "Float Studios",
    checkedInAt: Date.now() - 1000 * 60 * 42,
  },
  {
    id: "seed-3",
    handle: "@lex",
    coords: { lat: 34.0823, lng: -118.3633 }, // Da Poetry
    venueId: "da-poetry-lounge",
    venueName: "Da Poetry Lounge",
    checkedInAt: Date.now() - 1000 * 60 * 6,
  },
];

const SEED_CIPHERS: CipherBlast[] = [
  {
    id: "cipher-seed-1",
    handle: "@reign",
    coords: { lat: 34.1879, lng: -118.3899 },
    area: "North Hollywood",
    note: "Open cypher behind PA — pull up",
    blastedAt: Date.now() - 1000 * 60 * 30,
    expiresAt: Date.now() + 1000 * 60 * 60 * 3.5,
  },
];

export const useCircuitLive = create<CircuitLiveStore>((set, get) => ({
  pulses: SEED_PULSES,
  ciphers: SEED_CIPHERS,
  addPulse: (p) =>
    set((s) => ({ pulses: [...s.pulses.filter((x) => x.id !== p.id), p] })),
  removePulse: (id) => set((s) => ({ pulses: s.pulses.filter((p) => p.id !== id) })),
  blastCipher: (c) => {
    const now = Date.now();
    const blast: CipherBlast = {
      ...c,
      id: `cipher-${now}`,
      blastedAt: now,
      expiresAt: now + FOUR_HOURS,
    };
    set((s) => ({ ciphers: [...s.ciphers, blast] }));
    return blast;
  },
  prune: () => {
    const now = Date.now();
    set({ ciphers: get().ciphers.filter((c) => c.expiresAt > now) });
  },
}));
