"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  FileDown, 
  Search, 
  Filter,
  Activity,
  ExternalLink,
  Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ComplianceLog {
  id: string;
  ref_id?: string;
  created_at: string;
  actor_id?: string;
  action: string;
  target_org: string;
  purpose: string;
}

export default function AuditorLogsPage() {
  const [logs, setLogs] = useState<ComplianceLog[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("compliance_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      toast.error("Failed to load audit logs");
    } else {
      setLogs(data as ComplianceLog[]);
    }
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const generatePDF = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doc = new jsPDF() as any;
    
    // Add Aegis Header
    doc.setFontSize(22);
    doc.setTextColor(119, 228, 225); // Primary color
    doc.text("AEGIS COMPLIANCE REPORT", 105, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, 28, { align: "center" });
    doc.text("DPDP Act 2023 Section 8 Compliance Certificate", 105, 34, { align: "center" });

    // Table
    const tableData = logs.map(log => [
      log.ref_id || 'N/A',
      new Date(log.created_at).toLocaleString(),
      log.action,
      log.target_org,
      log.purpose
    ]);

    doc.autoTable({
      startY: 45,
      head: [['Ref ID', 'Timestamp', 'Action', 'Entity', 'Purpose']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [30, 30, 30], textColor: [255, 255, 255] },
      styles: { fontSize: 8 },
    });

    doc.save(`Aegis_Compliance_Log_${Date.now()}.pdf`);
    toast.success("Compliance report generated!");
  };

  const filteredLogs = logs.filter(log => 
    log.ref_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.target_org?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Lock className="text-primary h-10 w-10" />
            Immutable <span className="text-primary italic">Audit Logs</span>
          </h1>
          <p className="text-zinc-400 mt-2">Verified transaction trail for DPDP transparency and accountability.</p>
        </div>
        <div className="flex gap-4">
          <Button 
            onClick={generatePDF}
            className="bg-[#77e4e1] text-black hover:bg-[#5ac8c5] font-bold gap-2"
          >
            <FileDown className="h-4 w-4" /> Download Compliance Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card p-6 rounded-2xl border-white/5 bg-white/5 space-y-4">
             <div className="flex items-center gap-2 text-zinc-400 text-xs uppercase font-bold tracking-widest">
               <Filter className="h-3 w-3" /> Filters
             </div>
             <div className="space-y-4">
               <div className="space-y-2">
                 <Label className="text-zinc-500 text-[10px]">Search Ref ID / Entity</Label>
                 <div className="relative">
                   <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                   <Input 
                     placeholder="Search..." 
                     className="bg-black/20 border-white/10 pl-10 text-sm"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                   />
                 </div>
               </div>
             </div>
          </div>
          
          <div className="glass-card p-6 rounded-2xl border-white/5 bg-white/5">
             <div className="text-center space-y-2">
               <Activity className="mx-auto h-8 w-8 text-primary opacity-50" />
               <h3 className="text-2xl font-bold text-white tracking-tight">{logs.length}</h3>
               <p className="text-[10px] text-zinc-500 uppercase font-bold">Total Operations Logged</p>
             </div>
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="glass-card rounded-[2rem] border border-white/5 bg-black/40 backdrop-blur-3xl overflow-hidden">
             <div className="overflow-x-auto">
               <Table>
                 <TableHeader className="bg-white/5">
                   <TableRow className="border-white/5 hover:bg-transparent">
                     <TableHead className="text-zinc-400 font-bold text-[10px] tracking-widest uppercase">Timestamp</TableHead>
                     <TableHead className="text-zinc-400 font-bold text-[10px] tracking-widest uppercase">Action</TableHead>
                     <TableHead className="text-zinc-400 font-bold text-[10px] tracking-widest uppercase">Target Entity</TableHead>
                     <TableHead className="text-zinc-400 font-bold text-[10px] tracking-widest uppercase">Reference ID</TableHead>
                     <TableHead className="text-zinc-400 font-bold text-[10px] tracking-widest uppercase text-right">Details</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {isLoading ? (
                     <TableRow>
                       <TableCell colSpan={5} className="h-48 text-center text-zinc-500">
                         Initialising secure audit trail...
                       </TableCell>
                     </TableRow>
                   ) : filteredLogs.map((log) => (
                     <TableRow key={log.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                       <TableCell className="text-zinc-400 text-[11px] font-mono whitespace-nowrap">
                         {new Date(log.created_at).toLocaleString()}
                       </TableCell>
                       <TableCell>
                         <Badge variant="outline" className={`text-[10px] border-none px-0 ${
                           log.action.includes('ERASURE') ? 'text-red-400' : 
                           log.action.includes('APPROVE') ? 'text-emerald-400' : 'text-blue-400'
                         }`}>
                           {log.action}
                         </Badge>
                       </TableCell>
                       <TableCell className="text-white font-medium text-sm">
                         {log.target_org}
                       </TableCell>
                       <TableCell className="text-zinc-500 font-mono text-[11px]">
                         {log.ref_id || 'SYSTEM'}
                       </TableCell>
                       <TableCell className="text-right">
                         <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-500 hover:text-white">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                         </div>
                       </TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode, className?: string }) {
  return <label className={`block font-medium ${className}`}>{children}</label>;
}
