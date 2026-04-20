import { motion } from "framer-motion";
import { Heart, MessageCircle, Send, Play, Music, Youtube } from "lucide-react";
import perf1 from "@/assets/perf-1.jpg";
import perf2 from "@/assets/perf-2.jpg";
import perf3 from "@/assets/perf-3.jpg";
import perf4 from "@/assets/perf-4.jpg";
import heroImg from "@/assets/dantana-hero.jpg";

type FeedItem =
  | { id: string; kind: "soundcloud"; artist: string; title: string; plays: string; cover: string; waveform: number[] }
  | { id: string; kind: "youtube"; artist: string; title: string; thumb: string; views: string; duration: string }
  | { id: string; kind: "vertical"; artist: string; caption: string; cover: string; likes: string };

const FEED: FeedItem[] = [
  {
    id: "1",
    kind: "vertical",
    artist: "@dantanaprilly",
    caption: "Live from Da Poetry Lounge — new joint dropping Friday 🔥",
    cover: heroImg,
    likes: "4.2K",
  },
  {
    id: "2",
    kind: "soundcloud",
    artist: "DanTanaPrilly",
    title: "Helix Theory (Prod. Lab9)",
    plays: "12.4K",
    cover: perf2,
    waveform: Array.from({ length: 48 }, (_, i) => 20 + Math.sin(i * 0.5) * 18 + Math.random() * 30),
  },
  {
    id: "3",
    kind: "youtube",
    artist: "DNAi Labs",
    title: "Behind the Bars — Episode 02",
    thumb: perf3,
    views: "84K",
    duration: "9:14",
  },
  {
    id: "4",
    kind: "vertical",
    artist: "@valleyciphers",
    caption: "Monday night at Hang on to the Dream — the energy was unmatched",
    cover: perf1,
    likes: "1.8K",
  },
  {
    id: "5",
    kind: "soundcloud",
    artist: "DanTanaPrilly · Lab9",
    title: "No Coast Pressure (Demo)",
    plays: "3.1K",
    cover: perf4,
    waveform: Array.from({ length: 48 }, (_, i) => 20 + Math.cos(i * 0.4) * 20 + Math.random() * 25),
  },
];

const FeedShell = ({ children, label }: { children: React.ReactNode; label: string }) => (
  <div className="rounded-3xl bg-surface/70 chaos-border overflow-hidden shadow-card">
    <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/40">
      <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
        {label}
      </span>
      <div className="flex gap-3 text-muted-foreground">
        <Heart size={14} />
        <MessageCircle size={14} />
        <Send size={14} />
      </div>
    </div>
    {children}
  </div>
);

export const NetworkTab = () => {
  return (
    <div className="px-5 pt-4 pb-nav space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold tracking-tight">The Network</h2>
          <p className="text-xs text-muted-foreground font-mono">Aggregated drops from your circle</p>
        </div>
        <span className="rounded-full bg-accent/10 border border-accent/30 px-2.5 py-1 text-[10px] font-mono text-accent-glow uppercase tracking-wider">
          Live
        </span>
      </motion.div>

      {FEED.map((item, i) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {item.kind === "vertical" && (
            <FeedShell label="◉ Vertical">
              <div className="relative aspect-[9/14]">
                <img
                  src={item.cover}
                  alt={item.caption}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-background/30" />
                <button className="absolute inset-0 m-auto h-14 w-14 rounded-full glass-strong border border-primary/40 grid place-items-center">
                  <Play size={22} className="text-primary-glow ml-0.5" fill="currentColor" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-sm font-bold">{item.artist}</p>
                  <p className="text-xs text-foreground/85 mt-1 leading-snug">{item.caption}</p>
                  <p className="text-[10px] font-mono text-muted-foreground mt-2">♥ {item.likes}</p>
                </div>
              </div>
            </FeedShell>
          )}

          {item.kind === "soundcloud" && (
            <FeedShell label="◉ SoundCloud">
              <div className="p-4 flex gap-3">
                <div className="relative h-20 w-20 shrink-0 rounded-xl overflow-hidden">
                  <img src={item.cover} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  <button className="absolute inset-0 grid place-items-center bg-background/40">
                    <Play size={20} className="text-primary-glow" fill="currentColor" />
                  </button>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                    <Music size={10} /> {item.artist}
                  </p>
                  <p className="text-sm font-semibold mt-0.5 truncate">{item.title}</p>
                  <div className="mt-2 flex items-end gap-[2px] h-8">
                    {item.waveform.map((h, idx) => (
                      <span
                        key={idx}
                        className="flex-1 rounded-sm"
                        style={{
                          height: `${h}%`,
                          background:
                            idx < item.waveform.length / 3
                              ? "hsl(208 65% 66%)"
                              : "hsl(230 25% 25%)",
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] font-mono text-muted-foreground mt-1">{item.plays} plays</p>
                </div>
              </div>
            </FeedShell>
          )}

          {item.kind === "youtube" && (
            <FeedShell label="◉ YouTube">
              <div className="relative aspect-video">
                <img src={item.thumb} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-background/30" />
                <button className="absolute inset-0 m-auto h-14 w-14 rounded-2xl bg-accent grid place-items-center shadow-glow-red">
                  <Play size={22} className="text-accent-foreground ml-0.5" fill="currentColor" />
                </button>
                <span className="absolute bottom-2 right-2 glass rounded px-1.5 py-0.5 text-[10px] font-mono">
                  {item.duration}
                </span>
              </div>
              <div className="px-4 py-3">
                <p className="text-sm font-semibold leading-tight">{item.title}</p>
                <p className="text-[10px] font-mono text-muted-foreground mt-1 flex items-center gap-1.5">
                  <Youtube size={11} className="text-accent" /> {item.artist} · {item.views} views
                </p>
              </div>
            </FeedShell>
          )}
        </motion.div>
      ))}
    </div>
  );
};
