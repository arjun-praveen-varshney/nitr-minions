"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import ComplianceGauge from "@/components/dashboard/ComplianceGauge";
import FileUpload from "@/components/dashboard/FileUpload";
import AIScanningLoader from "@/components/dashboard/AIScanningLoader";
import { createClient } from "@/utils/supabase/client";
// No Lucide icons used directly in this file
import { WavyTop, WavyBottom } from "@/components/ui/waves";
import { GlowingHexagon } from "@/components/ui/GlowingHexagon";
import { DatabaseConnectors } from "@/components/DatabaseConnectors";

// Dynamic import for ReactFlow (requires window)
const DataMappingGraph = dynamic(
  () => import("@/components/dashboard/DataMappingGraph"),
  { ssr: false }
);

type ScanState = "idle" | "scanning" | "complete";

export default function DashboardPage() {
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [profile, setProfile] = useState<any>(null);
  const [ingestedData, setIngestedData] = useState<any[]>([]);
  const supabase = createClient();

  useState(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("users")
          .select("*")
          .eq("id", user.id)
          .single();
        setProfile(data);
      }
    };
    fetchProfile();
  });

  const handleFileAccepted = useCallback(() => {
    setScanState("scanning");
    setTimeout(() => {
      setScanState("complete");
    }, 3000);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-6 pt-0 pb-8 space-y-8 relative z-10 w-full">
        {/* Top DASHBOARD Banner Block */}
        <div className="flex items-center gap-4">
          <div className="flex-1 bg-black rounded-[2rem] h-24 relative overflow-hidden flex items-center shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-white/5">
            {/* Wavy Background specifically for this banner */}
            <svg
              viewBox="0 0 800 200"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-40 mix-blend-screen"
              preserveAspectRatio="xMidYMid slice"
            >
              <path
                d="M-100 50 C 100 150, 300 -50, 500 50 S 700 -50, 900 50
                   M-100 100 C 100 200, 300 0, 500 100 S 700 0, 900 100
                   M-100 150 C 100 250, 300 50, 500 150 S 700 50, 900 150"
                fill="none"
                stroke="#e8bcf0"
                strokeWidth="1.5"
                opacity="0.8"
              />
            </svg>
            <h2
              className="text-4xl font-extrabold text-white tracking-widest pl-10 relative z-10 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              DASHBOARD
            </h2>
          </div>
          {/* Placeholder decorative pills based on design */}
          <div className="flex flex-col gap-2 w-32">
            <div className="flex gap-2">
              <div className="h-4 w-8 bg-black rounded-full border border-white/5 shadow-md"></div>
              <div className="h-4 w-1 flex-1 bg-black rounded-full border border-white/5 shadow-md"></div>
            </div>
            <div className="h-3 w-full bg-black rounded-full border border-white/5 shadow-md"></div>
            <div className="h-8 w-full bg-black rounded-full border border-white/5 shadow-md mt-1"></div>
          </div>
        </div>

        {/* Integration: Database Connectors from Bytecamp */}
        <div className="glass-card p-6 rounded-[2rem] border border-white/5 bg-black/40 backdrop-blur-3xl shadow-2xl">
           <DatabaseConnectors onDataIngested={setIngestedData} />
        </div>

        {/* Top section: Gauge + Upload */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FileUpload onFileAccepted={handleFileAccepted} />
          <div className="space-y-6">
            {(scanState === "idle" || scanState === "scanning" || scanState === "complete") ? <ComplianceGauge /> : null}
            {scanState === "scanning" && <div className="mt-4"><AIScanningLoader /></div>}
          </div>
        </div>

        {/* Data Mapping Graph — shows after scan completes */}
        {scanState === "complete" && <DataMappingGraph profile={profile} externalData={ingestedData} />}

        {/* Pending DSARs table */}
        {/* <DSARTable /> */}
      </main>

      {/* Footer moved to layout or kept here as per preference, saasha has it in page */}
      <footer className="border-t border-white/10 mt-12 bg-black/20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-white/60">
          <span>© 2026 Aegis. DPDP Act Compliance Platform.</span>
          <span>Powered by Featherless AI</span>
        </div>
      </footer>
      {/* Immersive Dashboard Background Decor */}
      <div className="fixed inset-x-0 bottom-0 pointer-events-none z-0 w-full opacity-30 mix-blend-overlay">
        <WavyBottom />
      </div>
      <div className="fixed inset-x-0 top-0 pointer-events-none z-0 w-full opacity-20 hidden md:block">
        <WavyTop />
      </div>

      {/* Floating Hexagons */}
      <GlowingHexagon className="fixed -right-20 top-40 opacity-30 blur-[2px] pointer-events-none z-0 mix-blend-screen" size={250} delay={0} />
      <GlowingHexagon className="fixed left-80 bottom-10 opacity-20 blur-[4px] pointer-events-none z-0 mix-blend-screen" size={150} delay={2} />
      <GlowingHexagon className="fixed right-1/3 top-20 opacity-40 pointer-events-none z-0 mix-blend-screen" size={80} delay={1} />
    </div>
  );
}
