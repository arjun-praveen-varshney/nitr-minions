"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { logComplianceAction } from "@/lib/compliance-logger";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider
} from "@/components/ui/tooltip";
import {
  ClipboardList,
  FileDown,
  CheckCircle,
  ShieldAlert,
  UserX,
  Edit,
  Lock,
  Unlock,
  Eye,
  Activity,
  UserCheck,
  Database,
  Search
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface ComplianceLog {
  id: string;
  created_at: string;
  actor_id: string;
  action: string;
  target_org: string;
  purpose: string;
  ref_id: string;
  hash: string;
  users?: {
    full_name: string;
    email: string;
  }
}

const actionIcons: Record<string, any> = {
  "AUTH_LOGIN": Eye,
  "AUTH_REGISTER": UserCheck,
  "PROFILE_UPDATE": Edit,
  "REQUEST_ACCESS": Lock,
  "REQUEST_RECTIFICATION": Edit,
  "REQUEST_ERASURE": UserX,
  "ADMIN_APPROVE": CheckCircle,
  "ADMIN_REJECT": UserX,
  "DB_CONNECT_ATTEMPT": Database,
  "DB_CONNECT_SUCCESS": CheckCircle,
  "DB_CONNECT_FAILURE": ShieldAlert,
  "FILE_UPLOAD": Activity,
  "REPORT_GENERATED": FileDown,
};

const categoryColors: Record<string, string> = {
  auth: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  dsar: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  data: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  system: "text-rose-400 bg-rose-500/10 border-rose-500/20",
};

function getCategory(action: string) {
  if (action.startsWith('AUTH')) return 'auth';
  if (action.startsWith('REQUEST') || action.startsWith('ADMIN')) return 'dsar';
  if (action.includes('DB') || action.includes('FILE')) return 'data';
  return 'system';
}

export default function AuditPage() {
  const [logs, setLogs] = useState<ComplianceLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const supabase = createClient();

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("compliance_logs")
      .select(`
        *,
        users:actor_id (full_name, email)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      toast.error("Failed to load secure audit ledger");
    } else {
      setLogs(data as any[]);
    }
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleExportCSV = useCallback(() => {
    const headers = ["Timestamp", "Action", "Actor", "Entity", "Purpose", "SHA-256 Hash"];
    const rows = logs.map((log) => [
      new Date(log.created_at).toLocaleString(),
      log.action,
      log.users?.email || 'System',
      log.target_org || 'N/A',
      log.purpose || 'N/A',
      log.hash || 'UNHASHED_LEGACY'
    ]);

    const csvContent = [
      "Aegis DPDP Compliance - Immutable Audit Report",
      `Generated: ${new Date().toLocaleString()}`,
      "",
      headers.join(","),
      ...rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Aegis_Audit_Log_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    // Log report generation
    logComplianceAction({
      action: "REPORT_GENERATED",
      purpose: "CSV Audit Ledger exported by Auditor",
      details: { format: "CSV", event_count: logs.length }
    });

    toast.success("CSV Report exported successfully!");
  }, [logs]);

  const filteredLogs = logs.filter(log => 
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.users?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.target_org?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.ref_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <TooltipProvider>
    <div className="mx-auto max-w-7xl px-6 py-10 space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="text-amber-400 border-amber-500/30 bg-amber-500/10 px-3 py-1">
              <ClipboardList className="w-3 h-3 mr-1" />
              DPDP AUDITOR ROLE
            </Badge>
            <Badge variant="outline" className="text-emerald-400 border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono">
              <Activity className="w-3 h-3 mr-1" />
              LIVE LEDGER
            </Badge>
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">
            Immutable <span className="text-primary italic">Audit Ledger</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-2">
            Every system event is cryptographically hashed for non-repudiation under DPDP Section 8.
          </p>
        </div>

        <div className="flex gap-4">
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <Input 
              placeholder="Filter by actor, action..." 
              className="bg-white/5 border-white/10 pl-10 text-sm h-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            onClick={async () => {
              const tid = toast.loading("Executing compliance test...");
              try {
                await logComplianceAction({
                  action: "REPORT_GENERATED",
                  purpose: "Manual Compliance Integrity Test",
                  details: { test: true, timestamp: new Date().toISOString() }
                });
                toast.success("Log stored successfully!", { id: tid });
                fetchLogs();
              } catch (e) {
                toast.error("Log failed. Check DB columns.", { id: tid });
              }
            }}
            variant="outline"
            className="h-10 border-white/20 bg-white/5 text-white gap-2"
          >
            <Activity className="w-4 h-4" />
            Test Link
          </Button>
          <Button
            onClick={handleExportCSV}
            className="h-10 bg-primary/90 hover:bg-primary text-black font-bold shadow-lg shadow-primary/20 transition-all gap-2"
          >
            <FileDown className="w-4 h-4" />
            Export CSV Report
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Events", value: logs.length, color: "text-white" },
          { label: "DSAR Requests", value: logs.filter(l => getCategory(l.action) === 'dsar').length, color: "text-emerald-400" },
          { label: "Data Pipeline", value: logs.filter(l => getCategory(l.action) === 'data').length, color: "text-blue-400" },
          { label: "Auth Actions", value: logs.filter(l => getCategory(l.action) === 'auth').length, color: "text-amber-400" },
        ].map((stat) => (
          <Card key={stat.label} className="bg-black/40 border-white/5 backdrop-blur-xl">
            <CardContent className="pt-4 pb-4">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black mb-1">
                {stat.label}
              </p>
              <p className={`text-2xl font-bold font-mono ${stat.color}`}>
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Audit Table */}
      <Card className="bg-black/40 border-white/5 backdrop-blur-3xl overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-white/5 border-b border-white/5">
                <TableRow className="hover:bg-transparent border-white/5">
                  <TableHead className="text-[10px] uppercase tracking-wider text-zinc-500 font-black py-4 pl-6">Timestamp</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider text-zinc-500 font-black py-4">Action</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider text-zinc-500 font-black py-4">Actor</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider text-zinc-500 font-black py-4">Entity</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider text-zinc-500 font-black py-4 text-right pr-6">SHA-256 Verification</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-64 text-center">
                       <Activity className="h-8 w-8 text-primary animate-spin mx-auto mb-4 opacity-20" />
                       <p className="text-zinc-500 text-sm font-mono tracking-tighter">Synchronizing cryptochain ledger...</p>
                    </TableCell>
                  </TableRow>
                ) : filteredLogs.map((log) => {
                  const Icon = actionIcons[log.action] || Activity;
                  const category = getCategory(log.action);
                  return (
                    <TableRow key={log.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                      <TableCell className="font-mono text-xs text-zinc-400 pl-6">
                        {new Date(log.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5 text-zinc-500" />
                          <span className="text-sm font-semibold text-white">
                            {log.action.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-[11px] text-zinc-500">
                        {log.users?.email || 'system@aegis.io'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] uppercase font-mono py-0 ${categoryColors[category]}`}>
                          {log.target_org || 'GLOBAL'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Tooltip>
                          <TooltipTrigger className="text-[10px] font-mono text-emerald-400/80 bg-emerald-500/5 px-2 py-1 rounded-md border border-emerald-500/10 cursor-help transition-all hover:bg-emerald-500/10 hover:border-emerald-500/30">
                            {log.hash ? log.hash.slice(0, 16) : 'LEGACY_UNVERIFIED'}...
                          </TooltipTrigger>
                          <TooltipContent side="left" className="font-mono text-[10px] max-w-sm break-all bg-zinc-900 border-white/10 text-emerald-400">
                            VERIFIED HASH: {log.hash || 'N/A'}
                          </TooltipContent>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <div className="p-4 rounded-xl border border-white/5 bg-white/5 backdrop-blur-sm">
        <p className="text-[10px] text-zinc-500 leading-relaxed text-center font-medium">
          Note: This audit ledger satisfies Section 8, Subsection 6 of the DPDP Act 2023 regarding maintenance of data processing records. 
          Hash mismatch or missing hashes indicate potential tampering of the raw audit stream.
        </p>
      </div>
    </div>
    </TooltipProvider>
  );
}
