import { motion } from "framer-motion";
import { Verified, MapPin, Music2, Users, ImagePlus } from "lucide-react";
import perf1 from "@/assets/perf-1.jpg";
import perf2 from "@/assets/perf-2.jpg";
import perf3 from "@/assets/perf-3.jpg";
import perf4 from "@/assets/perf-4.jpg";
import { DNAHelixScore } from "@/components/identity/DNAHelixScore";

const media = [
  { src: perf1, type: "photo" as const, span: "row-span-2" },
  { src: perf2, type: "video" as const, span: "" },
  { src: perf3, type: "photo" as const, span: "" },
  { src: perf4, type: "video" as const, span: "" },
];

export const IdentityHubTab = () => {
  return (
    <div className="px-5 pt-4 pb-nav space-y-6">
      {/* Bio Card */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-3xl overflow-hidden chaos-border shadow-elevated"
      >
        <div className="relative aspect-[4/5]">
          {/* Headshot placeholder — awaiting upload of Dan Tana Prilutskiy portrait */}
          <div
            aria-label="Portrait placeholder for Dan Tana Prilutskiy"
            className="absolute inset-0 grid place-items-center"
            style={{
              background:
                "radial-gradient(120% 80% at 50% 0%, hsl(208 65% 66% / 0.18), transparent 60%), radial-gradient(120% 80% at 50% 100%, hsl(356 95% 46% / 0.16), transparent 55%), hsl(var(--surface-elevated))",
            }}
          >
            <div className="flex flex-col items-center gap-3 px-6 text-center">
              <span className="h-16 w-16 rounded-2xl border border-primary/40 bg-surface/70 grid place-items-center shadow-glow-blue">
                <ImagePlus size={26} className="text-primary-glow" />
              </span>
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">
                Headshot Pending
              </p>
              <p className="text-xs text-foreground/70 max-w-[14rem] leading-relaxed">
                Upload your portrait to lock in the Anchor Artist visual.
              </p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />

          <div className="absolute top-4 left-4 right-4 flex items-start justify-between">
            <span className="glass rounded-full px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-primary-glow border border-primary/30">
              Anchor Artist
            </span>
            <span className="glass rounded-full p-1.5 border border-border/40">
              <Verified size={14} className="text-primary-glow" />
            </span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-5">
            <h2 className="text-[28px] font-bold tracking-tight leading-tight">
              Dan Tana Prilutskiy
            </h2>
            <p className="text-sm text-muted-foreground mt-1.5 flex items-center gap-1.5">
              <MapPin size={12} className="text-accent" />
              San Fernando Valley · LA
            </p>
            <p className="text-sm leading-relaxed mt-3 text-foreground/85 max-w-prose">
              West Coast wordsmith. Lab-grown bars, stage-tested heart. Building Artist DNA one cypher at a time.
            </p>

            <div className="flex gap-2 mt-4">
              {["Hip-Hop", "Lyricist", "Live Show"].map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-secondary/70 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-foreground/80"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-border/40 bg-background/60">
          {[
            { icon: Music2, label: "Tracks", v: "47" },
            { icon: Users, label: "Network", v: "2.1K" },
            { icon: MapPin, label: "Shows", v: "31" },
          ].map((s) => (
            <div key={s.label} className="px-3 py-3 text-center">
              <s.icon size={14} className="mx-auto text-primary-glow mb-1" />
              <p className="text-base font-bold tabular-nums">{s.v}</p>
              <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-mono">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* DNA Score */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <DNAHelixScore score={87} />
      </motion.section>

      {/* Media Wall */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">
            Media Wall
          </h3>
          <span className="text-[10px] text-muted-foreground font-mono">{media.length} clips</span>
        </div>
        <div className="grid grid-cols-2 grid-rows-3 gap-2 auto-rows-[8rem]">
          {media.map((m, i) => (
            <motion.div
              key={i}
              whileTap={{ scale: 0.97 }}
              className={`relative overflow-hidden rounded-2xl bg-surface ${m.span}`}
            >
              <img
                src={m.src}
                alt={`Performance media ${i + 1}`}
                loading="lazy"
                width={800}
                height={1000}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
              {m.type === "video" && (
                <span className="absolute top-2 right-2 glass rounded-full px-1.5 py-0.5 text-[9px] font-mono text-accent-glow border border-accent/30">
                  ▸ REEL
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
};
