import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Sparkles, ShoppingBag, X, Play, Music2, Mic2, MapPin } from "lucide-react";
import { useArtistLab, type RhymeSuggestion } from "@/hooks/useArtistLab";
import { HighlightedDoc } from "@/components/lab/HighlightedDoc";

type Drawer = null | "rhyme" | "beats";

const typeStyles: Record<RhymeSuggestion["type"], { label: string; cls: string }> = {
  perfect: { label: "Perfect", cls: "bg-primary/15 text-primary-glow border-primary/30" },
  slant: { label: "Slant", cls: "bg-accent/15 text-accent-glow border-accent/30" },
  multi: { label: "Multi", cls: "bg-gradient-helix text-primary-foreground border-transparent" },
};

export const LabTab = () => {
  const {
    doc, setDoc, seedWord, setSeedWord, suggestions,
    beats, activeBeat, setActiveBeatId, insertWord,
    wordCount, lineCount, multisyllabicWords, sessionLocation,
  } = useArtistLab();

  const [drawer, setDrawer] = useState<Drawer>(null);

  return (
    <div className="px-5 pt-4 pb-nav">
      <div className="flex items-end justify-between mb-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">The Lab</h2>
          <p className="text-xs text-muted-foreground font-mono">Collaborative songwriting · AI-assisted</p>
        </div>
        <span className="rounded-full bg-primary/10 border border-primary/30 px-2.5 py-1 text-[10px] font-mono text-primary-glow uppercase tracking-wider">
          Session · Auto-save
        </span>
      </div>

      {/* Active beat strip */}
      <button
        onClick={() => setDrawer("beats")}
        className="w-full flex items-center gap-3 rounded-2xl bg-surface/70 chaos-border p-3 mb-3 text-left"
      >
        <span className="h-11 w-11 rounded-xl bg-gradient-helix grid place-items-center shadow-glow-blue">
          <Play size={18} className="text-primary-foreground ml-0.5" fill="currentColor" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Now Writing To</p>
          <p className="text-sm font-semibold truncate">
            {activeBeat.title} · <span className="text-muted-foreground font-normal">{activeBeat.producer}</span>
          </p>
        </div>
        <div className="text-right text-[10px] font-mono text-muted-foreground">
          <p>{activeBeat.bpm} BPM</p>
          <p>{activeBeat.key}</p>
        </div>
      </button>

      {/* Session location strip — populated when user checks in via The Circuit */}
      <div
        className={`mb-3 rounded-2xl px-3 py-2.5 flex items-center gap-2.5 border text-left transition-colors ${
          sessionLocation
            ? "bg-primary/10 border-primary/30"
            : "bg-surface/50 border-border/50"
        }`}
      >
        <span className={`h-8 w-8 rounded-lg grid place-items-center shrink-0 ${
          sessionLocation ? "bg-gradient-helix shadow-glow-blue" : "bg-secondary"
        }`}>
          <MapPin size={14} className={sessionLocation ? "text-primary-foreground" : "text-muted-foreground"} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            Session Location
          </p>
          <p className="text-sm font-semibold truncate">
            {sessionLocation ? `${sessionLocation.venueName} · ${sessionLocation.area}` : "Untagged — check-in via The Circuit"}
          </p>
        </div>
      </div>

      {/* Doc editor */}
      <div className="rounded-3xl bg-surface/70 chaos-border overflow-hidden shadow-card">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/40">
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground flex items-center gap-1.5">
            <Mic2 size={11} className="text-accent" /> untitled · v1
          </span>
          <span className="text-[10px] font-mono text-muted-foreground">
            {wordCount} words · {lineCount} lines · {multisyllabicWords.size} multi
          </span>
        </div>
        <div className="relative">
          <HighlightedDoc text={doc} highlights={multisyllabicWords} />
          <textarea
            value={doc}
            onChange={(e) => setDoc(e.target.value)}
            spellCheck={false}
            className="relative w-full min-h-[300px] bg-transparent p-4 font-mono text-sm leading-relaxed resize-none outline-none placeholder:text-muted-foreground/60 caret-primary-glow"
            placeholder="[Verse 1]&#10;Start writing..."
          />
        </div>
      </div>

      {/* Side action chips */}
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button
          onClick={() => setDrawer("rhyme")}
          className="rounded-2xl bg-secondary p-3 flex items-center gap-2 border border-border/60"
        >
          <span className="h-8 w-8 rounded-lg bg-primary/15 grid place-items-center">
            <Sparkles size={14} className="text-primary-glow" />
          </span>
          <div className="text-left">
            <p className="text-sm font-semibold">Rhyme Engine</p>
            <p className="text-[10px] font-mono text-muted-foreground">Slants · Multis</p>
          </div>
        </button>
        <button
          onClick={() => setDrawer("beats")}
          className="rounded-2xl bg-secondary p-3 flex items-center gap-2 border border-border/60"
        >
          <span className="h-8 w-8 rounded-lg bg-accent/15 grid place-items-center">
            <ShoppingBag size={14} className="text-accent-glow" />
          </span>
          <div className="text-left">
            <p className="text-sm font-semibold">Beatstars</p>
            <p className="text-[10px] font-mono text-muted-foreground">{beats.length} instrumentals</p>
          </div>
        </button>
      </div>

      {/* Drawers */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDrawer(null)}
              className="fixed inset-0 bg-background/70 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="fixed bottom-0 left-0 right-0 z-50 glass-strong rounded-t-3xl border-t border-border/60 max-h-[80vh] overflow-hidden flex flex-col"
            >
              <div className="pt-2 pb-1 grid place-items-center">
                <span className="h-1.5 w-12 rounded-full bg-muted-foreground/40" />
              </div>
              <div className="px-5 pb-3 flex items-center justify-between">
                <h3 className="text-base font-bold flex items-center gap-2">
                  {drawer === "rhyme" ? (
                    <><Sparkles size={16} className="text-primary-glow" /> Rhyme Engine</>
                  ) : (
                    <><ShoppingBag size={16} className="text-accent-glow" /> Beatstars Marketplace</>
                  )}
                </h3>
                <button onClick={() => setDrawer(null)} className="h-8 w-8 rounded-full bg-secondary grid place-items-center">
                  <X size={14} />
                </button>
              </div>

              <div className="overflow-y-auto px-5 pb-nav">
                {drawer === "rhyme" && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Seed word
                      </label>
                      <input
                        value={seedWord}
                        onChange={(e) => setSeedWord(e.target.value)}
                        className="mt-1 w-full rounded-xl bg-background/60 border border-border/60 px-3 py-2 font-mono text-sm outline-none focus:border-primary/60"
                        placeholder="fire, dna, valley..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {suggestions.map((s) => {
                        const ts = typeStyles[s.type];
                        return (
                          <button
                            key={s.word}
                            onClick={() => insertWord(s.word)}
                            className="rounded-2xl bg-surface/70 border border-border/60 p-3 text-left active:scale-95 transition-transform"
                          >
                            <p className="text-sm font-semibold">{s.word}</p>
                            <div className="flex items-center justify-between mt-1.5">
                              <span className={`rounded-full border px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider ${ts.cls}`}>
                                {ts.label}
                              </span>
                              <span className="text-[10px] font-mono text-muted-foreground">{s.syllables}σ</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] font-mono text-muted-foreground text-center">
                      Tap a word to drop it into the doc
                    </p>
                  </div>
                )}

                {drawer === "beats" && (
                  <div className="space-y-2">
                    {beats.map((b) => {
                      const isActive = b.id === activeBeat.id;
                      return (
                        <button
                          key={b.id}
                          onClick={() => { setActiveBeatId(b.id); setDrawer(null); }}
                          className={`w-full flex items-center gap-3 rounded-2xl p-3 border text-left transition-colors ${
                            isActive
                              ? "bg-primary/10 border-primary/40"
                              : "bg-surface/60 border-border/60"
                          }`}
                        >
                          <span className="h-11 w-11 rounded-xl bg-gradient-helix grid place-items-center shrink-0">
                            <Music2 size={16} className="text-primary-foreground" />
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{b.title}</p>
                            <p className="text-[11px] font-mono text-muted-foreground truncate">
                              {b.producer} · {b.bpm} BPM · {b.key}
                            </p>
                            <div className="flex gap-1 mt-1.5 flex-wrap">
                              {b.tags.map((t) => (
                                <span key={t} className="rounded-full bg-secondary/70 px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider text-foreground/70">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                          <span className="text-sm font-bold text-accent-glow font-mono">{b.price}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
