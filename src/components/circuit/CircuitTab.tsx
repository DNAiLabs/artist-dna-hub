import { motion, useMotionValue, useTransform, animate, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { MapPin, Calendar, Sparkles, Navigation } from "lucide-react";
import { useTheCircuit, type Venue } from "@/hooks/useTheCircuit";

const FILTERS: { key: "all" | Venue["type"]; label: string }[] = [
  { key: "all", label: "All" },
  { key: "open-mic", label: "Open Mic" },
  { key: "lounge", label: "Lounge" },
  { key: "bar", label: "Bar" },
  { key: "concert", label: "Listening" },
];

const SHEET_PEEK = 220;
const SHEET_OPEN = 480;

export const CircuitTab = () => {
  const { venues, allVenues, selected, selectedId, setSelectedId, filter, setFilter } =
    useTheCircuit();

  const [sheetOpen, setSheetOpen] = useState(false);
  const y = useMotionValue(0);
  const sheetHeight = useTransform(y, (v) => (sheetOpen ? SHEET_OPEN : SHEET_PEEK) - v);

  useEffect(() => {
    animate(y, 0, { duration: 0.3, ease: [0.16, 1, 0.3, 1] });
  }, [sheetOpen, y]);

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
              <stop offset="0%" stopColor="hsl(208 65% 66%)" stopOpacity="0.15" />
              <stop offset="100%" stopColor="hsl(230 33% 7%)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="600" fill="url(#grid)" />
          <rect width="400" height="600" fill="url(#mapGlow)" />
          {/* Stylized "freeways" */}
          <path d="M 0 280 Q 200 200 400 320" stroke="hsl(208 65% 66%)" strokeWidth="2" fill="none" opacity="0.25" strokeDasharray="6 4" />
          <path d="M 60 0 Q 100 300 180 600" stroke="hsl(356 95% 46%)" strokeWidth="2" fill="none" opacity="0.2" strokeDasharray="6 4" />
          <path d="M 320 0 Q 280 250 380 600" stroke="hsl(208 65% 66%)" strokeWidth="1.5" fill="none" opacity="0.18" strokeDasharray="4 6" />
        </svg>

        {/* Markers */}
        {allVenues.map((v) => {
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
              style={{ left: `${v.coords.x * 100}%`, top: `${v.coords.y * 100}%` }}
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
                      : "bg-surface-elevated border-primary/50 shadow-card"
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

        {/* "You are here" pulse */}
        <div className="absolute" style={{ left: "50%", top: "70%" }}>
          <span className="block h-3 w-3 rounded-full bg-primary-glow shadow-glow-blue" />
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

        <div className="px-5 pt-2 pb-3 flex items-start justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
              Now Showing
            </p>
            <h3 className="text-xl font-bold leading-tight mt-0.5">{selected.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{selected.area}</p>
          </div>
          <span className="rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-mono text-primary-glow border border-primary/30 flex items-center gap-1">
            <Sparkles size={10} /> {selected.vibe}% match
          </span>
        </div>

        <div className="px-5 flex items-center gap-2 text-xs text-foreground/85">
          <Calendar size={12} className="text-accent" />
          <span className="font-mono">{selected.night}</span>
        </div>

        <AnimatePresence>
          {sheetOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="px-5 pt-4 pb-nav space-y-4 overflow-y-auto"
            >
              <p className="text-sm leading-relaxed text-foreground/85">{selected.description}</p>

              <div className="grid grid-cols-2 gap-2">
                <button className="rounded-2xl bg-gradient-helix text-primary-foreground py-3 text-sm font-semibold shadow-glow-blue">
                  Add to Circuit
                </button>
                <button className="rounded-2xl bg-secondary text-secondary-foreground py-3 text-sm font-semibold border border-border">
                  Directions
                </button>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground mb-2">
                  Nearby Spots
                </p>
                <div className="space-y-2">
                  {venues.filter((v) => v.id !== selected.id).map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedId(v.id)}
                      className="w-full flex items-center gap-3 rounded-2xl bg-surface/70 p-3 border border-border/40 text-left"
                    >
                      <span className="h-9 w-9 rounded-full bg-primary/10 grid place-items-center">
                        <MapPin size={14} className="text-primary-glow" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{v.name}</p>
                        <p className="text-[11px] font-mono text-muted-foreground">{v.night}</p>
                      </div>
                      <span className="text-[10px] font-mono text-primary-glow">{v.vibe}%</span>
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
