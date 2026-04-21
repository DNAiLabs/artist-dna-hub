import { motion } from "framer-motion";
import { useMemo } from "react";
import { MapPin, Flame } from "lucide-react";
import type { Coords } from "@/hooks/useGeolocation";
import type { LivePulse, CipherBlast } from "@/hooks/useCircuitLive";
import type { VenueWithMeta } from "@/hooks/useTheCircuit";

interface DarkMapProps {
  center: Coords;
  radiusMiles: number;
  venues: VenueWithMeta[];
  pulses: LivePulse[];
  ciphers: CipherBlast[];
  selectedId: string;
  onSelectVenue: (id: string) => void;
  activeCipherId: string | null;
  onSelectCipher: (id: string) => void;
  showVenues: boolean;
}

/** Project a GPS coord onto a 0..1 plane centered on `user`. */
const project = (user: Coords, v: Coords, radiusMiles: number) => {
  const dLat = (v.lat - user.lat) * 69;
  const dLng = (v.lng - user.lng) * 69 * Math.cos((user.lat * Math.PI) / 180);
  const scale = 0.42 / radiusMiles;
  const x = 0.5 + dLng * scale;
  const y = 0.5 - dLat * scale;
  return {
    x: Math.max(0.04, Math.min(0.96, x)),
    y: Math.max(0.04, Math.min(0.96, y)),
    onScreen: x >= 0 && x <= 1 && y >= 0 && y <= 1,
  };
};

/**
 * Standard high-contrast dark-mode map. No API key needed.
 * Renders a Google-Maps-night-style canvas: water, parks, arterials,
 * highways, and a street grid. Coordinates project onto this canvas.
 */
export const DarkMap = ({
  center,
  radiusMiles,
  venues,
  pulses,
  ciphers,
  selectedId,
  onSelectVenue,
  activeCipherId,
  onSelectCipher,
  showVenues,
}: DarkMapProps) => {
  const venueProj = useMemo(
    () => venues.map((v) => ({ v, ...project(center, v.coords, radiusMiles) })),
    [venues, center, radiusMiles],
  );
  const pulseProj = useMemo(
    () => pulses.map((p) => ({ p, ...project(center, p.coords, radiusMiles) })),
    [pulses, center, radiusMiles],
  );
  const cipherProj = useMemo(
    () => ciphers.map((c) => ({ c, ...project(center, c.coords, radiusMiles) })),
    [ciphers, center, radiusMiles],
  );

  return (
    <div className="absolute inset-0 overflow-hidden bg-[hsl(228_28%_8%)]">
      {/* ===== Map canvas (Google-night style) ===== */}
      <svg
        viewBox="0 0 1000 1000"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          {/* Land base */}
          <linearGradient id="dm-land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="hsl(228 28% 9%)" />
            <stop offset="100%" stopColor="hsl(230 32% 6%)" />
          </linearGradient>
          {/* Park */}
          <linearGradient id="dm-park" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(160 30% 11%)" />
            <stop offset="100%" stopColor="hsl(160 32% 8%)" />
          </linearGradient>
          {/* Water */}
          <linearGradient id="dm-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(210 60% 14%)" />
            <stop offset="100%" stopColor="hsl(212 60% 10%)" />
          </linearGradient>
          {/* Soft glow under center */}
          <radialGradient id="dm-center-glow" cx="0.5" cy="0.5">
            <stop offset="0%" stopColor="hsl(208 65% 66%)" stopOpacity="0.10" />
            <stop offset="60%" stopColor="hsl(208 65% 66%)" stopOpacity="0" />
          </radialGradient>
          <pattern id="dm-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="hsl(228 22% 14%)" strokeWidth="0.6" />
          </pattern>
        </defs>

        {/* Land */}
        <rect width="1000" height="1000" fill="url(#dm-land)" />
        <rect width="1000" height="1000" fill="url(#dm-grid)" opacity="0.55" />

        {/* Hills / parks (Griffith-ish silhouettes) */}
        <path
          d="M 0 280 Q 180 200 360 250 T 720 240 T 1000 280 L 1000 360 Q 760 360 540 360 T 0 380 Z"
          fill="url(#dm-park)"
          opacity="0.85"
        />
        <path
          d="M 620 600 Q 760 540 880 600 T 1000 700 L 1000 760 L 620 760 Z"
          fill="url(#dm-park)"
          opacity="0.7"
        />

        {/* Reservoir */}
        <ellipse cx="780" cy="720" rx="80" ry="40" fill="url(#dm-water)" opacity="0.9" />

        {/* Local street grid (subtle) */}
        <g stroke="hsl(228 18% 18%)" strokeWidth="1" opacity="0.6">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`h${i}`} x1="0" x2="1000" y1={100 + i * 100} y2={100 + i * 100} />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`v${i}`} y1="0" y2="1000" x1={100 + i * 100} x2={100 + i * 100} />
          ))}
        </g>

        {/* Arterials (named-feeling) */}
        <g stroke="hsl(228 16% 26%)" strokeWidth="2.5" fill="none" opacity="0.85">
          <path d="M 0 500 L 1000 480" />
          <path d="M 500 0 L 520 1000" />
          <path d="M 0 700 Q 500 660 1000 720" />
          <path d="M 100 0 Q 140 500 220 1000" />
        </g>

        {/* Highways (101 / 405 vibe) — amber tint, thicker, with casing */}
        <g fill="none">
          <path
            d="M -20 420 Q 250 360 520 400 T 1020 440"
            stroke="hsl(40 30% 20%)"
            strokeWidth="9"
          />
          <path
            d="M -20 420 Q 250 360 520 400 T 1020 440"
            stroke="hsl(42 70% 55%)"
            strokeWidth="3.5"
            opacity="0.65"
          />
          <path
            d="M 320 -20 Q 360 300 420 560 T 540 1020"
            stroke="hsl(40 30% 20%)"
            strokeWidth="9"
          />
          <path
            d="M 320 -20 Q 360 300 420 560 T 540 1020"
            stroke="hsl(42 70% 55%)"
            strokeWidth="3.5"
            opacity="0.65"
          />
        </g>

        {/* Center glow */}
        <rect width="1000" height="1000" fill="url(#dm-center-glow)" />

        {/* Radius ring around user */}
        <circle
          cx="500"
          cy="500"
          r="380"
          fill="none"
          stroke="hsl(208 65% 66%)"
          strokeWidth="1"
          strokeDasharray="3 7"
          opacity="0.35"
        />
      </svg>

      {/* ===== Vignette for legibility ===== */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, hsl(230 33% 5% / 0.55) 100%)",
        }}
      />

      {/* ===== Venue pins ===== */}
      {showVenues &&
        venueProj.map(({ v, x, y }) => {
          const isActive = v.id === selectedId;
          return (
            <button
              key={v.id}
              onClick={() => onSelectVenue(v.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
              aria-label={v.name}
            >
              <motion.div
                animate={{ scale: isActive ? 1.18 : 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="relative"
              >
                {isActive && (
                  <span className="absolute inset-0 -m-3 rounded-full bg-primary/40 animate-ping" />
                )}
                <div
                  className={`relative h-9 w-9 rounded-full grid place-items-center border-2 ${
                    isActive
                      ? "bg-primary border-primary-glow shadow-glow-blue"
                      : v.isOpen
                        ? "bg-surface-elevated border-primary/55 shadow-card"
                        : "bg-surface-elevated border-border shadow-card opacity-85"
                  }`}
                >
                  <MapPin
                    size={14}
                    className={isActive ? "text-primary-foreground" : "text-primary-glow"}
                    fill="currentColor"
                  />
                </div>
                {isActive && (
                  <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap text-[9px] font-mono uppercase tracking-wider text-foreground bg-background/85 px-1.5 py-0.5 rounded border border-border/60">
                    {v.name}
                  </span>
                )}
              </motion.div>
            </button>
          );
        })}

      {/* ===== Live user pulses (blue) ===== */}
      {pulseProj.map(({ p, x, y }) => (
        <div
          key={p.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
        >
          <span className="relative block h-2.5 w-2.5 rounded-full bg-primary-glow shadow-glow-blue" />
          <span className="absolute inset-0 -m-1.5 rounded-full bg-primary/40 animate-ping" />
        </div>
      ))}

      {/* ===== Cipher blasts (red) ===== */}
      {cipherProj.map(({ c, x, y }) => {
        const highlight = activeCipherId === c.id;
        return (
          <button
            key={c.id}
            onClick={() => onSelectCipher(c.id)}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
            aria-label={`Cipher at ${c.area}`}
          >
            <motion.div
              animate={{ scale: highlight ? 1.3 : 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
              className="relative"
            >
              <span className="absolute inset-0 -m-2 rounded-full bg-accent/50 animate-ping" />
              <span className="relative h-3 w-3 rounded-full bg-accent shadow-glow-red ring-2 ring-background grid place-items-center">
                <Flame size={6} className="text-accent-foreground" />
              </span>
            </motion.div>
          </button>
        );
      })}

      {/* ===== You are here ===== */}
      <div
        className="absolute pointer-events-none"
        style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
      >
        <span className="relative block h-3.5 w-3.5 rounded-full bg-primary-glow shadow-glow-blue ring-2 ring-background" />
        <span className="absolute inset-0 -m-2 rounded-full bg-primary/30 animate-ping" />
      </div>
    </div>
  );
};
