import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  MapPin, Phone, Navigation, CheckCircle2, Sparkles, Clock,
  Search, X, Flame, Radio, Users,
} from "lucide-react";
import { useTheCircuit, type CircuitMode, type VenueWithMeta } from "@/hooks/useTheCircuit";
import type { Coords } from "@/hooks/useGeolocation";
import type { CipherBlast } from "@/hooks/useCircuitLive";
import { CommandCenter } from "@/components/circuit/CommandCenter";
import { DarkMap } from "@/components/circuit/DarkMap";
import { VenueDrawer } from "@/components/circuit/VenueDrawer";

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
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  // Measure available area beneath the fixed header (Command Center + Search).
  // The drawer needs an explicit pixel height so it can snap correctly.
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageHeight, setStageHeight] = useState(0);
  useEffect(() => {
    if (!stageRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      setStageHeight(entry.contentRect.height);
    });
    ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, []);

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

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
      {/* ===== FIXED TOP: Command Center (calendar + Stage/Booth/Rehearsal pills) ===== */}
      <CommandCenter
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        mode={mode === "cipher" ? "performing" : mode}
        onSelectMode={setMode}
      />

      {/* ===== FIXED TOP: Search + Cipher toggle ===== */}
      <div className="px-5 pt-3 pb-2.5 border-b border-border/40 z-20 bg-background/60 backdrop-blur-xl">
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
            className="w-full h-11 rounded-2xl bg-surface/80 border border-border pl-10 pr-28 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:border-primary/60 focus:bg-surface transition-colors"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {(search || searchedCenter) && (
              <button
                type="button"
                onClick={clearSearch}
                className="h-7 w-7 grid place-items-center rounded-full bg-secondary/80 text-muted-foreground"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMode(mode === "cipher" ? "performing" : "cipher")}
              className={`h-8 px-3 rounded-full flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                mode === "cipher"
                  ? "bg-accent text-accent-foreground shadow-glow-red"
                  : "bg-secondary/80 text-accent-glow border border-accent/40"
              }`}
              aria-pressed={mode === "cipher"}
            >
              <Flame size={11} /> Cipher
            </button>
          </div>
        </form>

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

      {/* ===== STAGE: map background + drawer overlay ===== */}
      <div ref={stageRef} className="relative flex-1 overflow-hidden">
        {/* Map BACKGROUND — Stage / Booth / Rehearsal pins filtered by mode */}
        <DarkMap
          center={center}
          radiusMiles={radiusMiles}
          venues={venues}
          pulses={pulses}
          ciphers={ciphers}
          selectedId={selectedId}
          onSelectVenue={setSelectedId}
          activeCipherId={activeCipherId}
          onSelectCipher={setActiveCipherId}
          showVenues={mode !== "cipher"}
        />

        {/* Cipher blast FAB (only on cipher tab) — sits ABOVE the map, BELOW the drawer */}
        {mode === "cipher" && (
          <button
            onClick={() => setCipherSheetOpen(true)}
            className="absolute right-4 top-4 h-11 px-4 rounded-full bg-accent text-accent-foreground shadow-glow-red flex items-center gap-2 text-xs font-bold uppercase tracking-wider z-20"
          >
            <Flame size={15} /> Blast Cipher
          </button>
        )}

        {/* Pull-up drawer FOREGROUND */}
        {stageHeight > 0 && (
          <VenueDrawer
            containerHeight={stageHeight}
            peekHeight={172}
            topInset={12}
            header={
              mode === "cipher" ? (
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-accent-glow flex items-center gap-1.5">
                  <Flame size={11} /> {ciphers.length} live · 4hr radius
                </p>
              ) : (
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
                  {venues.length} spots · {radiusMiles}mi
                  {selected && (
                    <span className="ml-2 text-primary-glow normal-case tracking-normal">
                      · {selected.distance.toFixed(1)} mi closest
                    </span>
                  )}
                </p>
              )
            }
          >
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
          </VenueDrawer>
        )}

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
    </div>
  );
};

// ============= Venue list (drawer body) =============

const VenueList = ({
  venues, selectedId, setSelectedId,
  handleCheckIn, sessionLocation, directionsUrl,
  justCheckedIn, radiusMiles, mode,
}: {
  venues: VenueWithMeta[];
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
    <div className="px-4 pt-1 space-y-2.5">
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
                : "bg-surface/80 border-border/50"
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

// ============= Cipher list (drawer body) =============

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
    <div className="px-4 pt-1 space-y-2.5">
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
                : "bg-surface/80 border-border/50"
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
