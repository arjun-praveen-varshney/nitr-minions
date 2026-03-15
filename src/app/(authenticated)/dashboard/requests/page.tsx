"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { logComplianceAction } from "@/lib/compliance-logger";
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Info,
  ShieldAlert,
  Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface DataRequest {
  id: string;
  ref_id: string;
  type: string;
  org_id: string;
  purpose: string;
  status: string;
  created_at: string;
  processed_at?: string;
  user_id: string;
  users?: {
    full_name: string;
    email: string;
    role: string;
  };
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<DataRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("data_requests")
      .select(`
        *,
        users!user_id (full_name, email, role)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      toast.error("Failed to load requests");
    } else {
      setRequests(data as DataRequest[]);
    }
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleProcessRequest = async (requestId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const { data: request } = await supabase
        .from("data_requests")
        .select("*, users!user_id (email)")
        .eq("id", requestId)
        .single();

      if (!request) return;

      // 1. If Erasure and Approved, trigger actual deletion
      if (status === 'APPROVED' && request.type === 'Erasure') {
        const userEmail = request.users?.email; // Assuming user email is available in request or joined
        
        // Demo logic: Trigger erasure on connected databases
        // In a real app, we'd fetch the specific org's database config from Supabase
        
        // Mocking calling the erasure APIs
        console.log(`Triggering erasure for ${userEmail} at ${request.org_id}`);
        
        // Example call to Postgres Erasure (if configured)
        // const pgResponse = await fetch("/api/dsar-erase-postgres", { ... });
      }

      // 2. Update status in DB
      const { error: updateError } = await supabase
        .from("data_requests")
        .update({ status, processed_at: new Date().toISOString() })
        .eq("id", requestId);

      if (updateError) throw updateError;

      // 3. Log compliance action
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Unauthorized");
      
      await logComplianceAction({
        action: `ADMIN_${status}_${request.type.toUpperCase()}` as any,
        target_org: request.org_id,
        purpose: `Processing ${request.type} request with Ref ID: ${request.ref_id}`,
        ref_id: request.ref_id
      });

      toast.success(`Request ${status.toLowerCase()} successfully and logged.`);
      fetchRequests();
    } catch (err) {
      console.error(err);
      toast.error("Process failed");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <ShieldAlert className="text-primary h-10 w-10" />
            Compliance <span className="text-primary italic">Desk</span>
          </h1>
          <p className="text-zinc-400 mt-2">Oversee and process Data Principal Rights requests under DPDP rules.</p>
        </div>
        <div className="flex gap-4">
          <Badge variant="outline" className="h-10 px-4 py-2 border-zinc-800 text-zinc-400 flex gap-2">
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            {requests.filter(r => r.status === 'PENDING').length} Pending
          </Badge>
          <Button variant="outline" className="border-white/10 bg-white/5 text-white gap-2">
             <Download className="h-4 w-4" /> Export Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="bg-black/40 border-white/5 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-white">Active Processing Queue</CardTitle>
            <CardDescription className="text-zinc-500">Real-time requests needing verification and mandatory action.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-20 text-zinc-600">
                <Clock className="animate-spin h-8 w-8" />
              </div>
            ) : requests.length === 0 ? (
              <div className="text-center py-20 text-zinc-600 space-y-3">
                <Info className="mx-auto h-12 w-12 opacity-20" />
                <p>No compliance requests currently in queue.</p>
              </div>
            ) : (
              <Table>
                <TableHeader className="border-white/5">
                  <TableRow className="hover:bg-transparent border-white/5">
                    <TableHead className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Reference ID</TableHead>
                    <TableHead className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Principal</TableHead>
                    <TableHead className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Request Type</TableHead>
                    <TableHead className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Purpose</TableHead>
                    <TableHead className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Status</TableHead>
                    <TableHead className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((req) => (
                    <TableRow key={req.id} className="border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="font-mono text-xs text-primary">{req.ref_id}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-white">{req.users?.full_name || 'Generic User'}</span>
                          <span className="text-[10px] text-zinc-500 uppercase">{req.users?.role}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={req.type === 'Erasure' ? 'destructive' : 'secondary'} className="text-[10px] uppercase">
                          {req.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-zinc-400 text-xs italic">
                        {req.purpose.replace(/_/g, ' ')}
                      </TableCell>
                      <TableCell>
                        {req.status === 'PENDING' ? (
                          <div className="flex items-center gap-2 text-amber-500">
                            <Clock className="h-3 w-3" />
                            <span className="text-[10px] font-bold">AWAITING</span>
                          </div>
                        ) : req.status === 'APPROVED' ? (
                          <div className="flex items-center gap-2 text-emerald-500">
                            <CheckCircle2 className="h-3 w-3" />
                            <span className="text-[10px] font-bold">RESOLVED</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-500">
                            <XCircle className="h-3 w-3" />
                            <span className="text-[10px] font-bold">REJECTED</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {req.status === 'PENDING' ? (
                          <div className="flex justify-end gap-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                              onClick={() => handleProcessRequest(req.id, 'REJECTED')}
                            >
                              Reject
                            </Button>
                            <Button 
                              size="sm" 
                              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                              onClick={() => handleProcessRequest(req.id, 'APPROVED')}
                            >
                              Approve
                            </Button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-zinc-600">Processed {req.processed_at ? new Date(req.processed_at).toLocaleDateString() : 'N/A'}</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
