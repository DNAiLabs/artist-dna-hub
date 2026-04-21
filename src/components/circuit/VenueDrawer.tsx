import { motion, useMotionValue, animate, type PanInfo } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ChevronUp } from "lucide-react";

interface VenueDrawerProps {
  /** Total available height for the drawer (in px). */
  containerHeight: number;
  /** Height of the "peek" state — shows handle + first card teaser. */
  peekHeight?: number;
  /** Top inset when fully expanded (so it doesn't cover header). */
  topInset?: number;
  children: React.ReactNode;
  /** Optional pinned header above the scrolling content. */
  header?: React.ReactNode;
}

/**
 * Pull-up bottom sheet with two snap points: peek + expanded.
 * Map sits behind, drawer floats over it, content scrolls when expanded.
 */
export const VenueDrawer = ({
  containerHeight,
  peekHeight = 168,
  topInset = 16,
  children,
  header,
}: VenueDrawerProps) => {
  const expandedHeight = Math.max(peekHeight, containerHeight - topInset);
  const peekY = expandedHeight - peekHeight; // larger Y = lower
  const expandedY = 0;

  const y = useMotionValue(peekY);
  const [snapped, setSnapped] = useState<"peek" | "expanded">("peek");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Re-snap to the same logical state if container resizes.
  useEffect(() => {
    const target = snapped === "peek" ? expandedHeight - peekHeight : 0;
    y.set(target);
  }, [containerHeight, expandedHeight, peekHeight, snapped, y]);

  const snapTo = (state: "peek" | "expanded") => {
    setSnapped(state);
    const target = state === "peek" ? expandedHeight - peekHeight : 0;
    animate(y, target, { type: "spring", stiffness: 380, damping: 36 });
    if (state === "peek" && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const current = y.get();
    const velocity = info.velocity.y;
    const midpoint = (expandedHeight - peekHeight) / 2;
    if (velocity < -400) return snapTo("expanded");
    if (velocity > 400) return snapTo("peek");
    if (current < midpoint) snapTo("expanded");
    else snapTo("peek");
  };

  return (
    <motion.div
      drag="y"
      dragConstraints={{ top: expandedY, bottom: peekY }}
      dragElastic={0.05}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      style={{ y, height: expandedHeight }}
      className="absolute left-0 right-0 bottom-0 z-30 glass-strong border-t border-border/60 rounded-t-3xl shadow-elevated flex flex-col touch-none"
    >
      {/* Drag handle */}
      <button
        type="button"
        onClick={() => snapTo(snapped === "peek" ? "expanded" : "peek")}
        className="w-full pt-2.5 pb-2 grid place-items-center"
        aria-label={snapped === "peek" ? "Expand list" : "Collapse list"}
      >
        <span className="block h-1.5 w-12 rounded-full bg-muted-foreground/40" />
      </button>

      {/* Pinned header (counts / sort) */}
      {header && (
        <div className="px-5 pb-2 flex items-center justify-between">
          {header}
          <motion.span
            animate={{ rotate: snapped === "expanded" ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 26 }}
            className="text-muted-foreground"
          >
            <ChevronUp size={14} />
          </motion.span>
        </div>
      )}

      {/* Scroll body */}
      <div
        ref={scrollRef}
        className={`flex-1 overflow-y-auto pb-nav touch-pan-y ${
          snapped === "expanded" ? "" : "overflow-hidden"
        }`}
      >
        {children}
      </div>
    </motion.div>
  );
};
