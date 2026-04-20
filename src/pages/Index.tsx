import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppHeader } from "@/components/shell/AppHeader";
import { BottomNav } from "@/components/shell/BottomNav";
import { IdentityHubTab } from "@/components/identity/IdentityHubTab";
import { NetworkTab } from "@/components/network/NetworkTab";
import { CircuitTab } from "@/components/circuit/CircuitTab";
import { LabTab } from "@/components/lab/LabTab";
import type { TabKey } from "@/types/app";

const TAB_META: Record<TabKey, { title: string; subtitle: string }> = {
  identity: { title: "Artist DNA | Identity Hub", subtitle: "DNAi Labs · Profile" },
  network: { title: "Artist DNA | The Network", subtitle: "DNAi Labs · Aggregator" },
  circuit: { title: "Artist DNA | The Circuit", subtitle: "DNAi Labs · Venues" },
  lab: { title: "Artist DNA | The Lab", subtitle: "DNAi Labs · AI Songwriter" },
};

const Index = () => {
  const [tab, setTab] = useState<TabKey>("identity");

  // SEO — update title per active tab
  useEffect(() => {
    document.title = TAB_META[tab].title;
    const desc =
      tab === "identity" ? "Anchor profile, DNA Score, and media wall for DanTanaPrilly on Artist DNA by DNAi Labs."
      : tab === "network" ? "Live aggregated feed of SoundCloud, YouTube, and vertical video drops from your circle."
      : tab === "circuit" ? "Discover LA open mics, lounges, and listening rooms. Tuesday: Da Poetry Lounge."
      : "Collaborative AI-assisted songwriting with rhyme engine and Beatstars marketplace integration.";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", desc);
  }, [tab]);

  return (
    <div className="mx-auto max-w-md min-h-screen bg-background relative">
      <AppHeader title={TAB_META[tab].title.split(" | ")[1]} subtitle={TAB_META[tab].subtitle} />

      <main className="relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {tab === "identity" && <IdentityHubTab />}
            {tab === "network" && <NetworkTab />}
            {tab === "circuit" && <CircuitTab />}
            {tab === "lab" && <LabTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
};

export default Index;
