import { motion } from "framer-motion";

interface DNAHelixScoreProps {
  score: number; // 0-100
  label?: string;
}

/**
 * Animated double-helix that visualizes an artist's DNA Score.
 * Renders as an SVG with two phase-shifted sine strands and rungs.
 */
export const DNAHelixScore = ({ score, label = "DNA Score" }: DNAHelixScoreProps) => {
  const width = 280;
  const height = 140;
  const points = 28;
  const amp = 38;

  const strandA: string[] = [];
  const strandB: string[] = [];
  for (let i = 0; i <= points; i++) {
    const t = i / points;
    const x = t * width;
    const yA = height / 2 + Math.sin(t * Math.PI * 4) * amp;
    const yB = height / 2 + Math.sin(t * Math.PI * 4 + Math.PI) * amp;
    strandA.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${yA.toFixed(1)}`);
    strandB.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${yB.toFixed(1)}`);
  }

  return (
    <div className="relative rounded-3xl bg-surface/60 chaos-border p-5 overflow-hidden shadow-card">
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{ background: "var(--gradient-glow)" }}
      />
      <div className="flex items-center justify-between mb-3 relative">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
            {label}
          </p>
          <div className="flex items-baseline gap-1.5 mt-1">
            <motion.span
              key={score}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl font-bold text-gradient-helix tabular-nums"
            >
              {score}
            </motion.span>
            <span className="text-sm text-muted-foreground font-mono">/100</span>
          </div>
        </div>
        <div className="text-right">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-mono text-primary uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            Pro Tier
          </span>
          <p className="text-[10px] text-muted-foreground mt-1.5 font-mono">+12 this week</p>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto relative">
        <defs>
          <linearGradient id="strandA" x1="0" x2="1">
            <stop offset="0%" stopColor="hsl(208 65% 66%)" stopOpacity="0.2" />
            <stop offset="50%" stopColor="hsl(208 80% 75%)" />
            <stop offset="100%" stopColor="hsl(208 65% 66%)" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="strandB" x1="0" x2="1">
            <stop offset="0%" stopColor="hsl(356 95% 46%)" stopOpacity="0.2" />
            <stop offset="50%" stopColor="hsl(356 90% 60%)" />
            <stop offset="100%" stopColor="hsl(356 95% 46%)" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Rungs */}
        {Array.from({ length: points + 1 }).map((_, i) => {
          const t = i / points;
          const x = t * width;
          const yA = height / 2 + Math.sin(t * Math.PI * 4) * amp;
          const yB = height / 2 + Math.sin(t * Math.PI * 4 + Math.PI) * amp;
          const filled = t * 100 <= score;
          return (
            <motion.line
              key={i}
              x1={x}
              y1={yA}
              x2={x}
              y2={yB}
              stroke={filled ? "url(#strandA)" : "hsl(230 25% 20%)"}
              strokeWidth={filled ? 1.2 : 0.6}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.025, duration: 0.4 }}
            />
          );
        })}

        <motion.path
          d={strandA.join(" ")}
          fill="none"
          stroke="url(#strandA)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.path
          d={strandB.join(" ")}
          fill="none"
          stroke="url(#strandB)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>

      <div className="grid grid-cols-3 gap-2 mt-2 relative">
        {[
          { k: "OUT", v: "94" },
          { k: "REACH", v: "71" },
          { k: "VIBE", v: "88" },
        ].map((m) => (
          <div key={m.k} className="rounded-xl bg-background/40 px-2 py-2 text-center">
            <p className="text-[9px] font-mono tracking-widest text-muted-foreground">{m.k}</p>
            <p className="text-base font-bold tabular-nums">{m.v}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
