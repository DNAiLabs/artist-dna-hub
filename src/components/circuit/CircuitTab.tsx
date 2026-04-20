import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import {
  MapPin, Phone, Navigation, CheckCircle2, Sparkles, Clock,
  Search, X, Mic2, Music2, Drum, Flame, Radio, Users,
} from "lucide-react";
import { useTheCircuit, type CircuitMode, type VenueWithMeta } from "@/hooks/useTheCircuit";
import type { Coords } from "@/hooks/useGeolocation";
import type { LivePulse, CipherBlast } from "@/hooks/useCircuitLive";

const MODE_TABS: { key: CircuitMode; label: string; Icon: typeof Mic2 }[] = [
  { key: "performing", label: "Performing", Icon: Mic2 },
  { key: "recording", label: "Recording", Icon: Music2 },
  { key: "rehearsing", label: "Rehearsing", Icon: Drum },
  { key: "cipher", label: "Cipher", Icon: Flame },
];

/** Project a GPS coord onto the SVG canvas, centered on `user`. */
const project = (user: Coords, v: Coords, radiusMiles: number) => {
  const dLat = (v.lat - user.lat) * 69;
  const dLng = (v.lng - user.lng) * 69 * Math.cos((user.lat * Math.PI) / 180);
  const scale = 0.4 / radiusMiles;
  const x = 0.5 + dLng * scale;
  const y = 0.5 - dLat * scale;
  return {
    x: Math.max(0.05, Math.min(0.95, x)),
    y: Math.max(0.06, Math.min(0.94, y)),
  };
};

const sinceLabel = (ts: number) => {
  const mins = Math.max(1, Math.round((Date.now() - ts) / 60000));
  if (mins < 60) return `${mins}m ago`;
  return `${Math.round(mins / 60)}h ago`;
};

export const CircuitTab = () => {
  const {
    mode, setMode, search, setSearch, submitSearch, clearSearch,
    searchedCenter, centerLabel,
    venues, selected, selectedId, setSelectedId,
    center, radiusMiles,
    pulses, ciphers, blast,
    checkIn, sessionLocation, directionsUrl,
  } = useTheCircuit();

  const [justCheckedIn, setJustCheckedIn] = useState<string | null>(null);
  const [cipherSheetOpen, setCipherSheetOpen] = useState(false);
  const [cipherNote, setCipherNote] = useState("");
  const [activeCipherId, setActiveCipherId] = useState<string | null>(null);

  const handleCheckIn = (v: VenueWithMeta) => {
    checkIn(v);
    setSelectedId(v.id);
    setJustCheckedIn(v.id);
    setTimeout(() => setJustCheckedIn(null), 2200);
  };

  const handleBlast = () => {
    const c = blast(cipherNote);
    setCipherNote("");
    setCipherSheetOpen(false);
    setActiveCipherId(c.id);
    setTimeout(() => setActiveCipherId(null), 2500);
  };

  // What renders on the map
  const venueProjections = useMemo(
    () => venues.map((v) => ({ id: v.id, ...project(center, v.coords, radiusMiles) })),
    [venues, center, radiusMiles]
  );
  const pulseProjections = useMemo(
    () => pulses.map((p) => ({ ...p, ...project(center, p.coords, radiusMiles) })),
    [pulses, center, radiusMiles]
  );
  const cipherProjections = useMemo(
    () => ciphers.map((c) => ({ ...c, ...project(center, c.coords, radiusMiles) })),
    [ciphers, center, radiusMiles]
  );

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
      {/* ===== Header: Search + Mode tabs ===== */}
      <div className="px-5 pt-3 pb-2 glass-strong border-b border-border/40 z-30">
        {/* Search */}
        <form
          onSubmit={(e) => { e.preventDefault(); submitSearch(); }}
          className="relative"
        >
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Enter Address or Zip Code"
            inputMode="search"
            className="w-full h-11 rounded-2xl bg-surface/80 border border-border pl-10 pr-10 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:border-primary/60 focus:bg-surface transition-colors"
          />
          {(search || searchedCenter) && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 grid place-items-center rounded-full bg-secondary/80 text-muted-foreground"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </form>

        {/* Mode toggle */}
        <div className="grid grid-cols-4 gap-1.5 mt-2.5 rounded-2xl bg-surface/60 p-1 border border-border/40">
          {MODE_TABS.map(({ key, label, Icon }) => {
            const active = mode === key;
            const isCipher = key === "cipher";
            return (
              <button
                key={key}
                onClick={() => setMode(key)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl text-[10px] font-mono uppercase tracking-wider transition-all ${
                  active
                    ? isCipher
                      ? "bg-accent text-accent-foreground shadow-glow-red"
                      : "bg-primary text-primary-foreground shadow-glow-blue"
                    : "text-muted-foreground"
                }`}
              >
                <Icon size={14} className={active ? "" : isCipher ? "text-accent-glow" : "text-primary-glow"} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-glow shadow-glow-blue" />
            Centered · {centerLabel}
          </span>
          <span className="flex items-center gap-1.5">
            <Users size={10} className="text-primary-glow" /> {pulses.length} live
            <Flame size={10} className="text-accent-glow ml-1" /> {ciphers.length}
          </span>
        </div>
      </div>

      {/* ===== Top half: Map ===== */}
      <div className="relative h-[42%] min-h-[280px] overflow-hidden border-b border-border/40">
        <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="cgrid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="hsl(230 25% 16%)" strokeWidth="0.5" />
            </pattern>
            <radialGradient id="cmapGlow" cx="0.5" cy="0.5">
              <stop offset="0%" stopColor="hsl(208 65% 66%)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="hsl(230 33% 7%)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cradius" cx="0.5" cy="0.5">
              <stop offset="0%" stopColor="hsl(208 65% 66%)" stopOpacity="0.10" />
              <stop offset="80%" stopColor="hsl(208 65% 66%)" stopOpacity="0.02" />
              <stop offset="100%" stopColor="hsl(208 65% 66%)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="400" fill="hsl(230 33% 7%)" />
          <rect width="400" height="400" fill="url(#cgrid)" />
          <rect width="400" height="400" fill="url(#cmapGlow)" />
          {/* Stylized freeways */}
          <path d="M 0 180 Q 200 120 400 220" stroke="hsl(208 65% 66%)" strokeWidth="1.5" fill="none" opacity="0.22" strokeDasharray="6 4" />
          <path d="M 60 0 Q 100 200 180 400" stroke="hsl(356 95% 46%)" strokeWidth="1.5" fill="none" opacity="0.18" strokeDasharray="6 4" />
          {/* Radius rings centered on user */}
          <circle cx="200" cy="200" r="160" fill="url(#cradius)" stroke="hsl(208 65% 66%)" strokeWidth="1" strokeDasharray="3 5" opacity="0.35" />
          <circle cx="200" cy="200" r="80" stroke="hsl(208 65% 66%)" strokeWidth="0.6" strokeDasharray="2 6" fill="none" opacity="0.25" />
        </svg>

        {/* Venue pins */}
        {mode !== "cipher" && venueProjections.map((proj) => {
          const v = venues.find((x) => x.id === proj.id);
          if (!v) return null;
          const isActive = v.id === selectedId;
          return (
            <button
              key={v.id}
              onClick={() => setSelectedId(v.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${proj.x * 100}%`, top: `${proj.y * 100}%` }}
              aria-label={v.name}
            >
              <motion.div
                animate={{ scale: isActive ? 1.18 : 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="relative"
              >
                {isActive && <span className="absolute inset-0 -m-3 rounded-full bg-primary/40 animate-ping" />}
                <div
                  className={`relative h-9 w-9 rounded-full grid place-items-center border-2 ${
                    isActive
                      ? "bg-primary border-primary-glow shadow-glow-blue"
                      : v.isOpen
                        ? "bg-surface-elevated border-primary/50 shadow-card"
                        : "bg-surface-elevated border-border shadow-card opacity-80"
                  }`}
                >
                  <MapPin size={14} className={isActive ? "text-primary-foreground" : "text-primary-glow"} fill="currentColor" />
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

        {/* Live user pulses (blue) */}
        {pulseProjections.map((p) => (
          <PulseDot key={p.id} pulse={p} />
        ))}

        {/* Cipher blasts (red) */}
        {cipherProjections.map((c) => (
          <CipherDot
            key={c.id}
            cipher={c}
            highlight={activeCipherId === c.id}
            onClick={() => setActiveCipherId(c.id)}
          />
        ))}

        {/* You-are-here */}
        <div className="absolute" style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}>
          <span className="relative block h-3.5 w-3.5 rounded-full bg-primary-glow shadow-glow-blue ring-2 ring-background" />
          <span className="absolute inset-0 -m-2 rounded-full bg-primary/30 animate-ping" />
        </div>

        {/* Cipher blast FAB (only on cipher tab) */}
        {mode === "cipher" && (
          <button
            onClick={() => setCipherSheetOpen(true)}
            className="absolute right-4 bottom-4 h-12 px-4 rounded-full bg-accent text-accent-foreground shadow-glow-red flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
          >
            <Flame size={15} /> Blast Cipher
          </button>
        )}
      </div>

      {/* ===== Bottom half: list ===== */}
      <div className="flex-1 overflow-y-auto pb-nav">
        {mode === "cipher" ? (
          <CipherList
            ciphers={ciphers}
            onSelect={(c) => setActiveCipherId(c.id)}
            activeId={activeCipherId}
            directionsUrl={directionsUrl}
            onOpenBlast={() => setCipherSheetOpen(true)}
          />
        ) : (
          <VenueList
            venues={venues}
            selected={selected}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            handleCheckIn={handleCheckIn}
            sessionLocation={sessionLocation}
            directionsUrl={directionsUrl}
            justCheckedIn={justCheckedIn}
            radiusMiles={radiusMiles}
            mode={mode}
          />
        )}
      </div>

      {/* ===== Cipher blast sheet ===== */}
      <AnimatePresence>
        {cipherSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setCipherSheetOpen(false)}
              className="absolute inset-0 bg-background/70 z-40"
            />
            <motion.div
              initial={{ y: 400 }} animate={{ y: 0 }} exit={{ y: 400 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="absolute bottom-0 left-0 right-0 glass-strong rounded-t-3xl border-t border-accent/40 z-50 px-5 pt-4 pb-nav"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-accent-glow flex items-center gap-1.5">
                    <Flame size={11} /> Blast a Cipher
                  </p>
                  <h3 className="text-lg font-bold mt-0.5">Live for 4 hours</h3>
                </div>
                <button onClick={() => setCipherSheetOpen(false)} className="h-8 w-8 grid place-items-center rounded-full bg-secondary/80">
                  <X size={14} />
                </button>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                Drops a red pulse at <span className="text-foreground">{centerLabel}</span> for everyone on the app.
              </p>
              <textarea
                value={cipherNote}
                onChange={(e) => setCipherNote(e.target.value)}
                rows={2}
                placeholder="What's the move? (e.g. 'Pull up — open mic at the spot')"
                className="w-full rounded-2xl bg-surface border border-border p-3 text-sm focus:outline-none focus:border-accent/60 resize-none"
              />
              <button
                onClick={handleBlast}
                className="mt-3 w-full h-12 rounded-2xl bg-accent text-accent-foreground font-bold text-sm shadow-glow-red flex items-center justify-center gap-2"
              >
                <Radio size={16} /> Drop the Pulse
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

// ============= Map dot subcomponents =============

const PulseDot = ({ pulse }: { pulse: LivePulse & { x: number; y: number } }) => (
  <div
    className="absolute -translate-x-1/2 -translate-y-1/2 group"
    style={{ left: `${pulse.x * 100}%`, top: `${pulse.y * 100}%` }}
  >
    <span className="relative block h-2.5 w-2.5 rounded-full bg-primary-glow shadow-glow-blue" />
    <span className="absolute inset-0 -m-1.5 rounded-full bg-primary/40 animate-ping" />
    <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap text-[8px] font-mono text-primary-glow opacity-0 group-hover:opacity-100 transition-opacity">
      {pulse.handle}
    </span>
  </div>
);

const CipherDot = ({
  cipher, highlight, onClick,
}: {
  cipher: CipherBlast & { x: number; y: number };
  highlight: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="absolute -translate-x-1/2 -translate-y-1/2"
    style={{ left: `${cipher.x * 100}%`, top: `${cipher.y * 100}%` }}
    aria-label={`Cipher at ${cipher.area}`}
  >
    <motion.div
      animate={{ scale: highlight ? 1.3 : 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 22 }}
      className="relative"
    >
      <span className="absolute inset-0 -m-2 rounded-full bg-accent/50 animate-ping" />
      <span className="relative block h-3 w-3 rounded-full bg-accent shadow-glow-red ring-2 ring-background grid place-items-center">
        <Flame size={6} className="text-accent-foreground" />
      </span>
    </motion.div>
  </button>
);

// ============= Venue list (bottom half) =============

const VenueList = ({
  venues, selected, selectedId, setSelectedId,
  handleCheckIn, sessionLocation, directionsUrl,
  justCheckedIn, radiusMiles, mode,
}: {
  venues: VenueWithMeta[];
  selected?: VenueWithMeta;
  selectedId: string;
  setSelectedId: (id: string) => void;
  handleCheckIn: (v: VenueWithMeta) => void;
  sessionLocation: { venueId: string } | null;
  directionsUrl: (v: { coords: Coords }) => string;
  justCheckedIn: string | null;
  radiusMiles: number;
  mode: CircuitMode;
}) => {
  if (venues.length === 0) {
    return (
      <div className="px-5 pt-8 text-center">
        <p className="text-sm text-muted-foreground">
          No {mode} spots within {radiusMiles} miles. Try a different area.
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-3 space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
          {venues.length} spots · {radiusMiles}mi
        </p>
        {selected && (
          <span className="text-[10px] font-mono text-primary-glow">
            {selected.distance.toFixed(1)} mi closest
          </span>
        )}
      </div>

      {venues.map((v) => {
        const isSelected = v.id === selectedId;
        const isTagged = sessionLocation?.venueId === v.id;
        return (
          <motion.div
            key={v.id}
            layout
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={() => setSelectedId(v.id)}
            className={`rounded-2xl p-3.5 border transition-colors cursor-pointer ${
              isSelected
                ? "bg-surface-elevated border-primary/50 shadow-glow-blue"
                : "bg-surface/70 border-border/50"
            }`}
          >
            <div className="flex items-start gap-3">
              <span className={`h-10 w-10 shrink-0 rounded-xl grid place-items-center border ${
                isSelected ? "bg-primary/20 border-primary/50" : "bg-primary/10 border-border/40"
              }`}>
                <MapPin size={16} className="text-primary-glow" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold leading-tight truncate">{v.name}</h4>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider border ${
                    v.isOpen
                      ? "text-primary-glow border-primary/30 bg-primary/10"
                      : "text-muted-foreground border-border/50 bg-secondary/40"
                  }`}>
                    {v.isOpen ? "Open" : "Closed"}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{v.area}</p>
                <div className="flex items-center gap-3 mt-1.5 text-[10px] font-mono text-muted-foreground">
                  <span className="flex items-center gap-1"><Navigation size={9} className="text-primary-glow" />{v.distance.toFixed(1)} mi</span>
                  <span className="flex items-center gap-1"><Clock size={9} className="text-primary-glow" />{v.nextChange}</span>
                  <span className="flex items-center gap-1"><Sparkles size={9} className="text-accent-glow" />{v.vibe}%</span>
                </div>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {isSelected && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 32 }}
                  className="overflow-hidden"
                >
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{v.description}</p>
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    <a
                      href={directionsUrl(v)}
                      target="_blank" rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-xl bg-secondary text-secondary-foreground py-2.5 text-[11px] font-semibold border border-border flex items-center justify-center gap-1"
                    >
                      <Navigation size={12} /> Route
                    </a>
                    <a
                      href={`tel:${v.phone}`}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-xl bg-secondary text-secondary-foreground py-2.5 text-[11px] font-semibold border border-border flex items-center justify-center gap-1"
                    >
                      <Phone size={12} /> Call
                    </a>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleCheckIn(v); }}
                      className={`rounded-xl py-2.5 text-[11px] font-semibold flex items-center justify-center gap-1 ${
                        isTagged
                          ? "bg-gradient-helix text-primary-foreground shadow-glow-blue"
                          : "bg-primary text-primary-foreground"
                      }`}
                    >
                      <CheckCircle2 size={12} />
                      {isTagged ? "Tagged" : "Check-in"}
                    </button>
                  </div>
                  {justCheckedIn === v.id && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                      className="mt-2 text-[10px] font-mono text-primary-glow text-center"
                    >
                      Pulse live → Lab session tagged
                    </motion.p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
};

// ============= Cipher list =============

const CipherList = ({
  ciphers, onSelect, activeId, directionsUrl, onOpenBlast,
}: {
  ciphers: CipherBlast[];
  onSelect: (c: CipherBlast) => void;
  activeId: string | null;
  directionsUrl: (v: { coords: Coords }) => string;
  onOpenBlast: () => void;
}) => {
  if (ciphers.length === 0) {
    return (
      <div className="px-5 pt-8 text-center space-y-3">
        <Flame size={28} className="text-accent-glow mx-auto" />
        <div>
          <p className="text-sm font-bold">No live ciphers right now</p>
          <p className="text-xs text-muted-foreground mt-1">Be the one to drop the pulse.</p>
        </div>
        <button
          onClick={onOpenBlast}
          className="mx-auto h-11 px-5 rounded-full bg-accent text-accent-foreground shadow-glow-red flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
        >
          <Flame size={14} /> Blast a Cipher
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 pt-3 space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-accent-glow flex items-center gap-1.5">
          <Flame size={11} /> {ciphers.length} live · 4hr radius
        </p>
      </div>
      {ciphers.map((c) => {
        const minsLeft = Math.max(0, Math.round((c.expiresAt - Date.now()) / 60000));
        const isActive = c.id === activeId;
        return (
          <motion.div
            key={c.id}
            layout
            onClick={() => onSelect(c)}
            className={`rounded-2xl p-3.5 border cursor-pointer ${
              isActive
                ? "bg-accent/15 border-accent/50 shadow-glow-red"
                : "bg-surface/70 border-border/50"
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="relative h-10 w-10 shrink-0 rounded-xl grid place-items-center bg-accent/15 border border-accent/40">
                <Flame size={16} className="text-accent-glow" />
                <span className="absolute inset-0 rounded-xl bg-accent/20 animate-pulse" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold leading-tight truncate">{c.handle}</h4>
                  <span className="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider text-accent-glow border border-accent/40 bg-accent/10">
                    {Math.floor(minsLeft / 60)}h {minsLeft % 60}m left
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">{c.area} · {sinceLabel(c.blastedAt)}</p>
                <p className="text-xs text-foreground/90 mt-1.5 leading-snug">{c.note}</p>
                <div className="mt-2.5 flex gap-2">
                  <a
                    href={directionsUrl(c)}
                    target="_blank" rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="rounded-xl bg-accent text-accent-foreground px-3 py-2 text-[11px] font-semibold flex items-center gap-1.5"
                  >
                    <Navigation size={12} /> Pull up
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
