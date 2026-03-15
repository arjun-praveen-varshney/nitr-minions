"use client";

import { useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { toast } from "sonner";
import { Trash2, Eye } from "lucide-react";

interface DSAR {
  id: string;
  citizen: string;
  email: string;
  type: "Delete Data" | "Access Data" | "Rectify Data" | "Port Data";
  date: string;
  status: "Pending";
  removing?: boolean;
}

const initialDSARs: DSAR[] = [
  {
    id: "DSAR-001",
    citizen: "Priya Sharma",
    email: "priya.s@email.com",
    type: "Delete Data",
    date: "2026-03-12",
    status: "Pending",
  },
  {
    id: "DSAR-002",
    citizen: "Rahul Verma",
    email: "rahul.v@email.com",
    type: "Access Data",
    date: "2026-03-11",
    status: "Pending",
  },
  {
    id: "DSAR-003",
    citizen: "Anita Desai",
    email: "anita.d@email.com",
    type: "Rectify Data",
    date: "2026-03-10",
    status: "Pending",
  },
  {
    id: "DSAR-004",
    citizen: "Vikram Singh",
    email: "vikram.s@email.com",
    type: "Delete Data",
    date: "2026-03-09",
    status: "Pending",
  },
  {
    id: "DSAR-005",
    citizen: "Meera Patel",
    email: "meera.p@email.com",
    type: "Port Data",
    date: "2026-03-08",
    status: "Pending",
  },
];

const typeMeta: Record<string, { color: string; Icon: typeof Trash2 }> = {
  "Delete Data": { color: "bg-red-500/15 text-red-400 border-red-500/30", Icon: Trash2 },
  "Access Data": { color: "bg-blue-500/15 text-blue-400 border-blue-500/30", Icon: Eye },
  "Rectify Data": { color: "bg-amber-500/15 text-amber-400 border-amber-500/30", Icon: Eye },
  "Port Data": { color: "bg-violet-500/15 text-violet-400 border-violet-500/30", Icon: Eye },
};

export default function DSARTable() {
  const [dsars, setDsars] = useState<DSAR[]>(initialDSARs);

  const handleApprove = (id: string, citizen: string, type: string) => {
    // Mark as removing to trigger animation
    setDsars((prev) =>
      prev.map((d) => (d.id === id ? { ...d, removing: true } : d))
    );

    // Remove after animation completes
    setTimeout(() => {
      setDsars((prev) => prev.filter((d) => d.id !== id));
    }, 400);

    toast.success(`DSAR Approved`, {
      description: `${type} request for ${citizen} has been processed successfully.`,
      duration: 4000,
    });
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-[2rem] p-8 border border-white/20 shadow-2xl min-h-[500px]">
      <div className="flex items-start justify-between mb-8 text-black mix-blend-plus-lighter">
        <div className="space-y-1">
          <h2 className="text-base font-medium">Pending DSARs : {dsars.length} Pending</h2>
          <p className="text-sm">
            Data Subject Access Requests from citizens under DPDP Act
          </p>
        </div>
        <div className="text-sm font-medium tracking-widest pt-4 pr-12">
          ACTION
        </div>
      </div>

      <div className="rounded-xl border border-border/50 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/50 bg-muted/30 hover:bg-muted/30">
              <TableHead className="text-xs font-semibold uppercase tracking-wider">ID</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Citizen</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Request Type</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Date</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dsars.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-white/60">
                  <p className="text-sm font-medium">All DSARs processed!</p>
                  <p className="text-xs">No pending requests</p>
                </TableCell>
              </TableRow>
            ) : (
              dsars.map((dsar) => {
                const meta = typeMeta[dsar.type] || typeMeta["Access Data"];
                return (
                  <TableRow
                    key={dsar.id}
                    className={`border-border/10 hover:bg-white/5 transition-colors ${dsar.removing ? "row-removing" : ""}`}
                  >
                    <TableCell className="font-mono text-xs text-white/50">
                      {dsar.id}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center text-xs font-semibold text-white">
                          {dsar.citizen.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{dsar.citizen}</p>
                          <p className="text-xs text-white/50">{dsar.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`text-xs px-2 py-1 rounded-sm flex items-center w-fit ${meta.color}`}>
                        <meta.Icon className="w-3 h-3 mr-1" />
                        {dsar.type}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-white/60">{dsar.date}</TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-1 bg-amber-500/20 text-amber-300 rounded-sm">
                        Pending
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        onClick={() => handleApprove(dsar.id, dsar.citizen, dsar.type)}
                        className="text-xs uppercase tracking-wider text-black font-semibold bg-white/20 hover:bg-white/40 px-4 py-2 rounded-lg transition-colors backdrop-blur-sm mr-8"
                      >
                        APPROVE
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
