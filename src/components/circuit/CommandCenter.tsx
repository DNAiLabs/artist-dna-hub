import { motion } from "framer-motion";
import { useMemo, useRef, useEffect } from "react";
import type { CircuitMode } from "@/hooks/useTheCircuit";

interface CommandCenterProps {
  selectedDate: Date;
  onSelectDate: (d: Date) => void;
  mode: CircuitMode;
  onSelectMode: (m: CircuitMode) => void;
}

const PILLS: { key: CircuitMode; label: string }[] = [
  { key: "performing", label: "The Stage" },
  { key: "recording", label: "The Booth" },
  { key: "rehearsing", label: "The Rehearsal" },
];

const DAY_ABBR = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const CommandCenter = ({
  selectedDate,
  onSelectDate,
  mode,
  onSelectMode,
}: CommandCenterProps) => {
  const days = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, []);

  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [selectedDate]);

  return (
    <div className="px-5 pt-3 pb-3 border-b border-border/40 glass-strong z-30">
      {/* Date strip */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">
          Command Center
        </p>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-primary-glow">
          {selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </p>
      </div>

      <div
        ref={scrollerRef}
        className="-mx-5 px-5 overflow-x-auto flex gap-2 pb-1 scroll-smooth"
        style={{ scrollbarWidth: "none" }}
      >
        {days.map((d) => {
          const active = isSameDay(d, selectedDate);
          const today = isSameDay(d, new Date());
          return (
            <button
              key={d.toISOString()}
              ref={active ? activeRef : undefined}
              onClick={() => onSelectDate(d)}
              className={`shrink-0 w-[58px] py-2 rounded-2xl border flex flex-col items-center gap-0.5 transition-colors ${
                active
                  ? "bg-primary text-primary-foreground border-primary shadow-glow-blue"
                  : "bg-surface/70 border-border/50 text-foreground/85"
              }`}
            >
              <span
                className={`text-[9px] font-mono uppercase tracking-widest ${
                  active ? "text-primary-foreground/80" : "text-muted-foreground"
                }`}
              >
                {DAY_ABBR[d.getDay()]}
              </span>
              <span className="text-base font-bold tabular-nums leading-none">
                {d.getDate()}
              </span>
              {today && (
                <span
                  className={`mt-0.5 h-1 w-1 rounded-full ${
                    active ? "bg-primary-foreground" : "bg-accent shadow-glow-red"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Pill nav */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {PILLS.map(({ key, label }) => {
          const active = mode === key;
          return (
            <motion.button
              key={key}
              onClick={() => onSelectMode(key)}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              className={`relative h-11 rounded-full text-[11px] font-bold uppercase tracking-[0.18em] border transition-colors ${
                active
                  ? "bg-foreground text-background border-foreground shadow-elevated"
                  : "bg-surface/60 text-foreground/75 border-border/60"
              }`}
            >
              {label}
              {active && (
                <motion.span
                  layoutId="commandPillGlow"
                  className="absolute inset-0 rounded-full ring-1 ring-primary-glow/50 shadow-glow-blue pointer-events-none"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
