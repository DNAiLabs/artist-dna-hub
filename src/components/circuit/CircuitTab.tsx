import { motion, useMotionValue, useTransform, animate, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { MapPin, Phone, Navigation, CheckCircle2, Sparkles, Clock, Crosshair } from "lucide-react";
import { useTheCircuit, type FilterKey, type VenueWithMeta } from "@/hooks/useTheCircuit";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "studio", label: "Studios" },
  { key: "open-mic", label: "Open Mic" },
  { key: "venue", label: "Venues" },
  { key: "rehearsal", label: "Rehearsal" },
];

const SHEET_PEEK = 240;
const SHEET_OPEN = 520;

/** Projects a venue's GPS coords onto the SVG canvas, centered on the user. */
const project = (
  user: { lat: number; lng: number },
  v: { lat: number; lng: number },
  radiusMiles: number
) => {
  // 1° lat ≈ 69 mi; 1° lng ≈ 69 * cos(lat) mi
  const dLat = (v.lat - user.lat) * 69;
  const dLng = (v.lng - user.lng) * 69 * Math.cos((user.lat * Math.PI) / 180);
  // Map the radius to ~40% of the canvas (so pins stay inside)
  const scale = 0.4 / radiusMiles;
  const x = 0.5 + dLng * scale;
  const y = 0.5 - dLat * scale; // y is inverted on screen
  return {
    x: Math.max(0.06, Math.min(0.94, x)),
    y: Math.max(0.08, Math.min(0.78, y)),
  };
};

export const CircuitTab = () => {
  const {
    venues, allVenues, selected, selectedId, setSelectedId,
    filter, setFilter, coords, usingFallback, radiusMiles,
    checkIn, sessionLocation, directionsUrl,
  } = useTheCircuit();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [justCheckedIn, setJustCheckedIn] = useState<string | null>(null);
  const y = useMotionValue(0);
  const sheetHeight = useTransform(y, (v) => (sheetOpen ? SHEET_OPEN : SHEET_PEEK) - v);

  useEffect(() => {
    animate(y, 0, { type: "spring", stiffness: 320, damping: 32 });
  }, [sheetOpen, y]);

  const handleCheckIn = (v: VenueWithMeta) => {
    checkIn(v);
    setJustCheckedIn(v.id);
    setTimeout(() => setJustCheckedIn(null), 2200);
  };

  const projections = useMemo(
    () => allVenues.map((v) => ({ id: v.id, ...project(coords, v.coords, radiusMiles) })),
    [allVenues, coords, radiusMiles]
  );

  if (!selected) {
    return (
      <div className="px-5 pt-10 text-center text-sm text-muted-foreground">
        No venues within {radiusMiles} miles. Try expanding your range.
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-4rem)] overflow-hidden">
      {/* Stylized map background */}
      <div className="absolute inset-0 bg-gradient-surface">
        <svg viewBox="0 0 400 600" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="hsl(230 25% 16%)" strokeWidth="0.5" />
            </pattern>
            <radialGradient id="mapGlow" cx="0.5" cy="0.4">
              <stop offset="0%" stopColor="hsl(208 65% 66%)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="hsl(230 33% 7%)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="radiusFade" cx="0.5" cy="0.5">
              <stop offset="0%" stopColor="hsl(208 65% 66%)" stopOpacity="0.08" />
              <stop offset="80%" stopColor="hsl(208 65% 66%)" stopOpacity="0.02" />
              <stop offset="100%" stopColor="hsl(208 65% 66%)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="600" fill="url(#grid)" />
          <rect width="400" height="600" fill="url(#mapGlow)" />
          {/* Radius ring centered on user */}
          <circle cx="200" cy="300" r="160" fill="url(#radiusFade)" stroke="hsl(208 65% 66%)" strokeWidth="1" strokeDasharray="3 5" opacity="0.35" />
          <circle cx="200" cy="300" r="80" stroke="hsl(208 65% 66%)" strokeWidth="0.6" strokeDasharray="2 6" fill="none" opacity="0.25" />
          {/* Stylized "freeways" */}
          <path d="M 0 280 Q 200 200 400 320" stroke="hsl(208 65% 66%)" strokeWidth="2" fill="none" opacity="0.22" strokeDasharray="6 4" />
          <path d="M 60 0 Q 100 300 180 600" stroke="hsl(356 95% 46%)" strokeWidth="2" fill="none" opacity="0.18" strokeDasharray="6 4" />
        </svg>

        {/* Markers */}
        {allVenues.map((v) => {
          const proj = projections.find((p) => p.id === v.id);
          if (!proj) return null;
          const isActive = v.id === selectedId;
          const visible = filter === "all" || v.type === filter;
          return (
            <button
              key={v.id}
              onClick={() => {
                setSelectedId(v.id);
                setSheetOpen(true);
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${proj.x * 100}%`, top: `${proj.y * 100}%` }}
              aria-label={v.name}
            >
              <motion.div
                animate={{
                  scale: isActive ? 1.15 : 1,
                  opacity: visible ? 1 : 0.25,
                }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="relative"
              >
                {isActive && (
                  <span className="absolute inset-0 -m-3 rounded-full bg-primary/40 animate-ping" />
                )}
                <div
                  className={`relative h-10 w-10 rounded-full grid place-items-center border-2 ${
                    isActive
                      ? "bg-accent border-accent-glow shadow-glow-red"
                      : v.isOpen
                        ? "bg-surface-elevated border-primary/50 shadow-card"
                        : "bg-surface-elevated border-border shadow-card opacity-80"
                  }`}
                >
                  <MapPin size={16} className={isActive ? "text-accent-foreground" : "text-primary-glow"} fill="currentColor" />
                </div>
                {isActive && (
                  <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap text-[10px] font-mono uppercase tracking-wider text-foreground bg-background/80 px-2 py-0.5 rounded">
                    {v.name}
                  </span>
                )}
              </motion.div>
            </button>
          );
        })}

        {/* "You are here" pulse — center of map */}
        <div className="absolute" style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}>
          <span className="relative block h-3.5 w-3.5 rounded-full bg-primary-glow shadow-glow-blue ring-2 ring-background" />
          <span className="absolute inset-0 -m-2 rounded-full bg-primary/30 animate-ping" />
        </div>
      </div>

      {/* Floating filter chips */}
      <div className="absolute top-3 left-0 right-0 px-5 z-20">
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-5 px-5 scrollbar-none">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                filter === f.key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "glass border-border/60 text-foreground/80"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {usingFallback && (
          <p className="mt-2 text-[10px] font-mono uppercase tracking-wider text-muted-foreground glass rounded-full px-3 py-1 inline-flex items-center gap-1.5">
            <Crosshair size={10} className="text-primary-glow" /> Valley default · enable location for live distance
          </p>
        )}
      </div>

      {/* Recenter FAB */}
      <button
        onClick={() => setSheetOpen(false)}
        className="absolute right-5 z-20 h-11 w-11 rounded-full glass-strong border border-border/60 grid place-items-center shadow-card"
        style={{ bottom: `calc(${SHEET_PEEK}px + 1rem)` }}
        aria-label="Recenter"
      >
        <Navigation size={18} className="text-primary-glow" />
      </button>

      {/* Bottom Sheet */}
      <motion.div
        drag="y"
        dragConstraints={{ top: -(SHEET_OPEN - SHEET_PEEK), bottom: 0 }}
        dragElastic={0.1}
        style={{ height: sheetHeight }}
        onDragEnd={(_, info) => {
          if (info.offset.y < -60 || info.velocity.y < -300) setSheetOpen(true);
          else if (info.offset.y > 60 || info.velocity.y > 300) setSheetOpen(false);
        }}
        className="absolute bottom-0 left-0 right-0 glass-strong rounded-t-3xl border-t border-border/60 shadow-elevated z-30 overflow-hidden"
      >
        <div className="pt-2 pb-1 grid place-items-center">
          <span className="h-1.5 w-12 rounded-full bg-muted-foreground/40" />
        </div>

        <div className="px-5 pt-2 pb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
              Now Showing · {selected.distance.toFixed(1)} mi
            </p>
            <h3 className="text-xl font-bold leading-tight mt-0.5 truncate">{selected.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{selected.area}</p>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider border ${
                selected.isOpen
                  ? "bg-primary/15 text-primary-glow border-primary/30"
                  : "bg-accent/15 text-accent-glow border-accent/30"
              }`}
            >
              {selected.isOpen ? "Open Now" : "Closed"}
            </span>
            <span className="rounded-full bg-secondary/70 px-2 py-0.5 text-[9px] font-mono text-muted-foreground border border-border/40 flex items-center gap-1">
              <Sparkles size={9} /> {selected.vibe}% match
            </span>
          </div>
        </div>

        <div className="px-5 flex items-center gap-2 text-xs text-foreground/85">
          <Clock size={12} className="text-primary-glow" />
          <span className="font-mono">{selected.nextChange}</span>
        </div>

        <AnimatePresence>
          {sheetOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="px-5 pt-4 pb-nav space-y-4 overflow-y-auto"
            >
              <p className="text-sm leading-relaxed text-foreground/85">{selected.description}</p>

              <div className="grid grid-cols-3 gap-2">
                <a
                  href={directionsUrl(selected)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl bg-accent text-accent-foreground py-3 text-xs font-semibold shadow-glow-red flex items-center justify-center gap-1.5"
                >
                  <Navigation size={14} /> Directions
                </a>
                <a
                  href={`tel:${selected.phone}`}
                  className="rounded-2xl bg-secondary text-secondary-foreground py-3 text-xs font-semibold border border-border flex items-center justify-center gap-1.5"
                >
                  <Phone size={14} /> Call
                </a>
                <button
                  onClick={() => handleCheckIn(selected)}
                  className={`rounded-2xl py-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    sessionLocation?.venueId === selected.id
                      ? "bg-gradient-helix text-primary-foreground shadow-glow-blue"
                      : "bg-primary/15 text-primary-glow border border-primary/30"
                  }`}
                >
                  <CheckCircle2 size={14} />
                  {sessionLocation?.venueId === selected.id ? "Tagged" : "Check-in"}
                </button>
              </div>

              <AnimatePresence>
                {justCheckedIn === selected.id && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[11px] font-mono text-primary-glow text-center"
                  >
                    Session tagged → {selected.name} · open The Lab
                  </motion.p>
                )}
              </AnimatePresence>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground mb-2">
                  Nearby · {radiusMiles}mi radius
                </p>
                <div className="space-y-2">
                  {venues.filter((v) => v.id !== selected.id).map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedId(v.id)}
                      className="w-full flex items-center gap-3 rounded-2xl bg-surface/70 p-3 border border-border/40 text-left"
                    >
                      <span className="h-9 w-9 rounded-full bg-primary/10 grid place-items-center shrink-0">
                        <MapPin size={14} className="text-primary-glow" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{v.name}</p>
                        <p className="text-[11px] font-mono text-muted-foreground truncate">
                          {v.distance.toFixed(1)} mi · {v.nextChange}
                        </p>
                      </div>
                      <span
                        className={`text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${
                          v.isOpen
                            ? "text-primary-glow border-primary/30 bg-primary/10"
                            : "text-muted-foreground border-border/50 bg-secondary/40"
                        }`}
                      >
                        {v.isOpen ? "Open" : "Closed"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
