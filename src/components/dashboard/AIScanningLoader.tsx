"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Brain, Shield, Search } from "lucide-react";

export default function AIScanningLoader() {
  return (
    <div className="glass-card rounded-2xl p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center">
            <Brain className="w-5 h-5 text-violet-400" />
          </div>
          <div className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-violet-500 animate-ping" />
          <div className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-violet-500" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Featherless AI scanning for Indian PII...
          </h3>
          <p className="text-xs text-muted-foreground">
            Detecting Aadhaar, PAN, Voter ID, and other sensitive fields
          </p>
        </div>
      </div>

      {/* Fake scan progress */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Search className="w-4 h-4 text-muted-foreground animate-pulse" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-3/4 skeleton-shimmer" />
            <Skeleton className="h-3 w-1/2 skeleton-shimmer" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Shield className="w-4 h-4 text-muted-foreground animate-pulse" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-5/6 skeleton-shimmer" />
            <Skeleton className="h-3 w-2/3 skeleton-shimmer" />
          </div>
        </div>
      </div>

      {/* Animated scan bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Scanning data fields...</span>
          <span className="animate-pulse">Processing</span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
            style={{
              animation: "scan-progress 3s ease-in-out",
              width: "100%",
            }}
          />
        </div>
        <style jsx>{`
          @keyframes scan-progress {
            0% { width: 0%; }
            30% { width: 35%; }
            60% { width: 70%; }
            80% { width: 88%; }
            100% { width: 100%; }
          }
        `}</style>
      </div>

      {/* Fake detected items */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { field: "Aadhaar Numbers", count: "—", color: "text-red-400" },
          { field: "PAN Card IDs", count: "—", color: "text-red-400" },
          { field: "Email Addresses", count: "—", color: "text-amber-400" },
          { field: "Phone Numbers", count: "—", color: "text-amber-400" },
        ].map((item) => (
          <div
            key={item.field}
            className="flex items-center justify-between p-2 rounded-lg bg-muted/20"
          >
            <span className="text-xs text-muted-foreground">{item.field}</span>
            <Skeleton className="h-4 w-8 skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}
