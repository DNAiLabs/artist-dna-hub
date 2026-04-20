import { useEffect, useMemo, useState } from "react";
import { useGeolocation, distanceMiles, type Coords } from "@/hooks/useGeolocation";
import { useSessionLocation } from "@/hooks/useSessionLocation";
import { useCircuitLive } from "@/hooks/useCircuitLive";

export type VenueType = "studio" | "open-mic" | "venue" | "rehearsal";
export type CircuitMode = "performing" | "recording" | "rehearsing" | "cipher";

export interface VenueHours {
  /** 0 = Sunday … 6 = Saturday. open/close in 24h "HH:MM". null = closed that day. */
  [day: number]: { open: string; close: string } | null;
}

export interface Venue {
  id: string;
  name: string;
  description: string;
  area: string;
  type: VenueType;
  phone: string;
  coords: Coords;
  hours: VenueHours;
  vibe: number; // 0-100 — DNA vibe match
}

// Standard hours helpers
const ALWAYS = (open: string, close: string): VenueHours =>
  Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((d) => [d, { open, close }])) as VenueHours;

const WEEKLY = (
  base: { open: string; close: string },
  overrides: Partial<Record<number, { open: string; close: string } | null>> = {}
): VenueHours => {
  const out: VenueHours = ALWAYS(base.open, base.close);
  for (const [d, v] of Object.entries(overrides)) out[Number(d)] = v as never;
  return out;
};

// Valley + Greater LA curated list — real coordinates, real phone numbers.
const VENUES: Venue[] = [
  {
    id: "da-poetry-lounge",
    name: "Da Poetry Lounge",
    description:
      "Legendary spoken-word + cypher night at Greenway Court. Get on the list early.",
    area: "Fairfax, LA",
    type: "open-mic",
    phone: "+13239551500",
    coords: { lat: 34.0823, lng: -118.3633 },
    hours: WEEKLY({ open: "00:00", close: "00:00" }, {
      0: null, 1: null, 2: { open: "21:00", close: "23:30" },
      3: null, 4: null, 5: null, 6: null,
    }),
    vibe: 96,
  },
  {
    id: "kulaks-woodshed",
    name: "Kulak's Woodshed",
    description:
      "Iconic North Hollywood listening room. Acoustic, songwriter-first, livestreamed nightly.",
    area: "North Hollywood",
    type: "venue",
    phone: "+18187621221",
    coords: { lat: 34.1684, lng: -118.3766 },
    hours: WEEKLY({ open: "19:00", close: "23:00" }, { 1: null }),
    vibe: 89,
  },
  {
    id: "float-studios",
    name: "Float Studios",
    description:
      "Boutique recording + mixing in the heart of the Valley. Tracking room with vintage Neve.",
    area: "Tarzana",
    type: "studio",
    phone: "+18185551032",
    coords: { lat: 34.1716, lng: -118.5526 },
    hours: ALWAYS("10:00", "02:00"),
    vibe: 92,
  },
  {
    id: "pa-rehearsal",
    name: "PA Rehearsal Studios",
    description:
      "24/7 lockouts and hourly rooms. Backline included, loading dock, gear-friendly.",
    area: "North Hollywood",
    type: "rehearsal",
    phone: "+18187693200",
    coords: { lat: 34.1879, lng: -118.3899 },
    hours: ALWAYS("00:00", "23:59"),
    vibe: 81,
  },
  {
    id: "the-oak",
    name: "The Oak Room",
    description:
      "Intimate listening room. Curated R&B and acoustic nights, host-vetted lineups.",
    area: "Sherman Oaks",
    type: "venue",
    phone: "+18185558811",
    coords: { lat: 34.1511, lng: -118.4489 },
    hours: WEEKLY({ open: "19:30", close: "00:00" }, { 0: null, 1: null, 2: null }),
    vibe: 84,
  },
  {
    id: "east-west",
    name: "EastWest Studios",
    description:
      "Historic Hollywood tracking facility. Studio 1, the room where the records get made.",
    area: "Hollywood",
    type: "studio",
    phone: "+13234698000",
    coords: { lat: 34.0915, lng: -118.3334 },
    hours: ALWAYS("09:00", "23:59"),
    vibe: 90,
  },
  {
    id: "center-staging",
    name: "Center Staging",
    description:
      "Premier rehearsal complex used by major touring acts. Cartage, backline, full PA.",
    area: "Burbank",
    type: "rehearsal",
    phone: "+18188421300",
    coords: { lat: 34.1781, lng: -118.3273 },
    hours: ALWAYS("08:00", "23:59"),
    vibe: 86,
  },
  {
    id: "hotel-cafe",
    name: "Hotel Café",
    description:
      "Hollywood's premier songwriter listening room. Industry showcases nightly.",
    area: "Hollywood",
    type: "venue",
    phone: "+13234617700",
    coords: { lat: 34.1016, lng: -118.3267 },
    hours: WEEKLY({ open: "19:00", close: "01:30" }),
    vibe: 91,
  },
];

// Maps the high-level mode to the curated venue.type values
const MODE_TYPES: Record<CircuitMode, VenueType[]> = {
  performing: ["venue", "open-mic"],
  recording: ["studio"],
  rehearsing: ["rehearsal"],
  cipher: [], // cipher mode shows blasts, not venues
};

export interface VenueWithMeta extends Venue {
  distance: number;
  isOpen: boolean;
  nextChange: string;
}

const pad = (n: number) => n.toString().padStart(2, "0");
const fmtTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${pad(m)} ${period}`;
};

const computeStatus = (
  hours: VenueHours,
  now = new Date()
): { isOpen: boolean; nextChange: string } => {
  const day = now.getDay();
  const today = hours[day];
  const cur = now.getHours() * 60 + now.getMinutes();

  if (today) {
    const [oh, om] = today.open.split(":").map(Number);
    const [ch, cm] = today.close.split(":").map(Number);
    const openMin = oh * 60 + om;
    let closeMin = ch * 60 + cm;
    if (today.open === "00:00" && today.close === "23:59") {
      return { isOpen: true, nextChange: "Open 24/7" };
    }
    if (closeMin <= openMin) closeMin += 24 * 60;
    if (cur >= openMin && cur < closeMin) {
      return { isOpen: true, nextChange: `Closes ${fmtTime(today.close)}` };
    }
    if (cur < openMin) {
      return { isOpen: false, nextChange: `Opens ${fmtTime(today.open)}` };
    }
  }

  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const slot = hours[d];
    if (slot) {
      const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d];
      return { isOpen: false, nextChange: `Opens ${dayName} ${fmtTime(slot.open)}` };
    }
  }
  return { isOpen: false, nextChange: "Closed" };
};

// Tiny mock geocoder — recognises a handful of Valley zips & area names so the
// search bar feels real. Falls back to user GPS center if no match.
const ZIP_INDEX: Record<string, { area: string; coords: Coords }> = {
  "91604": { area: "Studio City", coords: { lat: 34.1436, lng: -118.4017 } },
  "91423": { area: "Sherman Oaks", coords: { lat: 34.1511, lng: -118.4489 } },
  "91356": { area: "Tarzana", coords: { lat: 34.1716, lng: -118.5526 } },
  "91601": { area: "North Hollywood", coords: { lat: 34.1684, lng: -118.3766 } },
  "91505": { area: "Burbank", coords: { lat: 34.1781, lng: -118.3273 } },
  "90028": { area: "Hollywood", coords: { lat: 34.1016, lng: -118.3267 } },
  "90036": { area: "Fairfax", coords: { lat: 34.0823, lng: -118.3633 } },
};
const NAME_INDEX: { match: RegExp; area: string; coords: Coords }[] = [
  { match: /studio city/i, area: "Studio City", coords: { lat: 34.1436, lng: -118.4017 } },
  { match: /sherman oaks/i, area: "Sherman Oaks", coords: { lat: 34.1511, lng: -118.4489 } },
  { match: /tarzana/i, area: "Tarzana", coords: { lat: 34.1716, lng: -118.5526 } },
  { match: /(north hollywood|noho)/i, area: "North Hollywood", coords: { lat: 34.1684, lng: -118.3766 } },
  { match: /burbank/i, area: "Burbank", coords: { lat: 34.1781, lng: -118.3273 } },
  { match: /hollywood/i, area: "Hollywood", coords: { lat: 34.1016, lng: -118.3267 } },
  { match: /(fairfax|la brea|wehst|west hollywood|weho)/i, area: "Fairfax", coords: { lat: 34.0823, lng: -118.3633 } },
];

export const mockGeocode = (q: string): { area: string; coords: Coords } | null => {
  const trimmed = q.trim();
  if (!trimmed) return null;
  if (ZIP_INDEX[trimmed]) return ZIP_INDEX[trimmed];
  for (const n of NAME_INDEX) if (n.match.test(trimmed)) return { area: n.area, coords: n.coords };
  return null;
};

export const useTheCircuit = () => {
  const { coords: gpsCoords, status, usingFallback } = useGeolocation();
  const setSessionLocation = useSessionLocation((s) => s.setLocation);
  const sessionLocation = useSessionLocation((s) => s.location);

  const pulses = useCircuitLive((s) => s.pulses);
  const ciphers = useCircuitLive((s) => s.ciphers);
  const addPulse = useCircuitLive((s) => s.addPulse);
  const blastCipher = useCircuitLive((s) => s.blastCipher);
  const prune = useCircuitLive((s) => s.prune);

  // Prune expired ciphers every minute
  useEffect(() => {
    prune();
    const id = setInterval(prune, 60_000);
    return () => clearInterval(id);
  }, [prune]);

  const [mode, setMode] = useState<CircuitMode>("performing");
  const [search, setSearch] = useState("");
  const [searchedCenter, setSearchedCenter] = useState<{ area: string; coords: Coords } | null>(null);

  // The map's effective center: searched location if any, otherwise GPS / fallback
  const center = searchedCenter?.coords ?? gpsCoords;
  const centerLabel = searchedCenter?.area ?? (usingFallback ? "Studio City" : "Your location");

  const [selectedId, setSelectedId] = useState<string>(VENUES[0].id);
  const RADIUS_MILES = 20;

  const enriched = useMemo<VenueWithMeta[]>(() => {
    return VENUES.map((v) => {
      const { isOpen, nextChange } = computeStatus(v.hours);
      return {
        ...v,
        distance: distanceMiles(center, v.coords),
        isOpen,
        nextChange,
      };
    })
      .filter((v) => v.distance <= RADIUS_MILES)
      .sort((a, b) => a.distance - b.distance);
  }, [center]);

  const visibleVenues = useMemo(() => {
    if (mode === "cipher") return [];
    const types = MODE_TYPES[mode];
    return enriched.filter((v) => types.includes(v.type));
  }, [enriched, mode]);

  const selected = useMemo(
    () =>
      visibleVenues.find((v) => v.id === selectedId) ??
      visibleVenues[0] ??
      enriched[0],
    [visibleVenues, enriched, selectedId]
  );

  const submitSearch = (q?: string) => {
    const query = q ?? search;
    const result = mockGeocode(query);
    if (result) setSearchedCenter(result);
    else setSearchedCenter(null);
  };
  const clearSearch = () => {
    setSearch("");
    setSearchedCenter(null);
  };

  const checkIn = (v: VenueWithMeta) => {
    setSessionLocation({
      venueId: v.id,
      venueName: v.name,
      area: v.area,
      checkedInAt: Date.now(),
    });
    addPulse({
      id: "me",
      handle: "@you",
      coords: v.coords,
      venueId: v.id,
      venueName: v.name,
      checkedInAt: Date.now(),
    });
  };

  const blast = (note: string) => {
    return blastCipher({
      handle: "@you",
      coords: center,
      area: centerLabel,
      note: note || "Cypher live — pull up",
    });
  };

  const directionsUrl = (v: { coords: Coords }) =>
    `https://www.google.com/maps/dir/?api=1&destination=${v.coords.lat},${v.coords.lng}&travelmode=driving`;

  return {
    // mode + search
    mode,
    setMode,
    search,
    setSearch,
    submitSearch,
    clearSearch,
    searchedCenter,
    centerLabel,

    // venues
    venues: visibleVenues,
    allVenues: enriched,
    selected,
    selectedId,
    setSelectedId,

    // location
    center,
    coords: center,
    gpsCoords,
    geoStatus: status,
    usingFallback,
    radiusMiles: RADIUS_MILES,

    // community
    pulses,
    ciphers,
    blast,

    // session
    checkIn,
    sessionLocation,
    directionsUrl,
  };
};
