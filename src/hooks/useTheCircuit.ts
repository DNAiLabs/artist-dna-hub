import { useMemo, useState } from "react";

export interface Venue {
  id: string;
  name: string;
  description: string;
  night: string;
  area: string;
  type: "open-mic" | "lounge" | "bar" | "concert";
  /** Normalized 0-1 coordinates within the visualized map area */
  coords: { x: number; y: number };
  vibe: number; // 0-100 — DNA vibe match
}

const VENUES: Venue[] = [
  {
    id: "poetry-lounge",
    name: "Da Poetry Lounge",
    description: "Legendary spoken-word + cypher night. Get your name on the list early.",
    night: "Tuesdays · 9PM",
    area: "Fairfax, LA",
    type: "open-mic",
    coords: { x: 0.62, y: 0.48 },
    vibe: 96,
  },
  {
    id: "hang-on-dream",
    name: "Hang on to the Dream",
    description: "Underground hip-hop showcase — mix of seasoned acts and fresh blood.",
    night: "Mondays · 8PM",
    area: "North Hollywood",
    type: "lounge",
    coords: { x: 0.48, y: 0.32 },
    vibe: 91,
  },
  {
    id: "universal-bar",
    name: "Universal Bar & Grill",
    description: "Valley staple. Live band karaoke, full kitchen, friendly to first-timers.",
    night: "Wed–Sun · 7PM",
    area: "Universal City",
    type: "bar",
    coords: { x: 0.4, y: 0.45 },
    vibe: 78,
  },
  {
    id: "the-oak",
    name: "The Oak",
    description: "Intimate listening room. Acoustic sets and curated R&B nights.",
    night: "Thursdays · 8:30PM",
    area: "Sherman Oaks",
    type: "concert",
    coords: { x: 0.34, y: 0.6 },
    vibe: 84,
  },
];

/**
 * useTheCircuit — manages venue list, selection, and (later) location/permission state.
 * Decoupled so the UI stays dumb and an API/geolocation source can drop in later.
 */
export const useTheCircuit = () => {
  const [selectedId, setSelectedId] = useState<string>(VENUES[0].id);
  const [filter, setFilter] = useState<Venue["type"] | "all">("all");

  const venues = useMemo(
    () => (filter === "all" ? VENUES : VENUES.filter((v) => v.type === filter)),
    [filter]
  );

  const selected = useMemo(
    () => VENUES.find((v) => v.id === selectedId) ?? VENUES[0],
    [selectedId]
  );

  return {
    venues,
    allVenues: VENUES,
    selected,
    selectedId,
    setSelectedId,
    filter,
    setFilter,
  };
};
