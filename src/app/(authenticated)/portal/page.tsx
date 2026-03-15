"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import DataMappingGraph from "@/components/dashboard/DataMappingGraph";
import { 
  Shield, 
  FileText, 
  ArrowUpRight, 
  Loader2, 
  Database as DatabaseIcon,
  CheckCircle2, 
  XCircle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/portal/profile-form";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface UserProfile {
  id: string;
  full_name?: string;
  phone?: string;
  aadhaar?: string;
  unique_id?: string;
  organization_name?: string;
  email?: string;
  profile_completed?: boolean;
}

interface DataRequest {
  id: string;
  ref_id: string;
  type: string;
  org_id: string;
  purpose: string;
  status: string;
  created_at: string;
  user_id: string;
}

export default function PortalPage() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function getData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        const { data: profileData } = await supabase
          .from("users")
          .select("*")
          .eq("id", user.id)
          .single();
        setProfile(profileData as UserProfile);
      }
      setIsLoading(false);
    }
    getData();
  }, [supabase]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!profile?.profile_completed) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <div className="max-w-xl w-full">
          <ProfileForm onComplete={() => window.location.reload()} userId={user?.id || ""} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Immersive Header Section */}
      <div className="relative overflow-hidden pt-12 pb-8 px-8">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -mr-64 -mt-64 pointer-events-none" />
        
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary px-3 py-1">
                  Citizen Protection Active
                </Badge>
              </div>
              <h1 className="text-5xl font-extrabold text-white tracking-tight mb-3">
                My Data <span className="text-primary italic">Portal</span>
              </h1>
              <p className="text-zinc-400 text-lg max-w-2xl leading-relaxed">
                Welcome back, <span className="text-white font-semibold">{profile?.full_name || user?.email}</span>. 
                Your Digital Personal Data is being monitored in real-time.
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Button className="rounded-full px-6 bg-white text-black hover:bg-zinc-200 gap-2 h-11 font-bold">
                View All Rights <ArrowUpRight className="w-4 h-4" />
              </Button>
              <Button variant="outline" className="rounded-full px-6 border-white/10 bg-white/5 text-white hover:bg-white/10 h-11">
                History
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-2xl border-white/5 bg-white/5 space-y-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="text-zinc-500 text-sm font-medium">Data Health Score</p>
              <h3 className="text-3xl font-bold text-white">94/100</h3>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-[94%]" />
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border-white/5 bg-white/5 space-y-4">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
              <DatabaseIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-zinc-500 text-sm font-medium">Connector Strength</p>
              <h3 className="text-3xl font-bold text-white">Active</h3>
            </div>
            <p className="text-xs text-zinc-500">Real-time sync established</p>
          </div>

          <div className="glass-card p-6 rounded-2xl border-white/5 bg-white/5 space-y-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-zinc-500 text-sm font-medium">Profile Discovery</p>
              <h3 className="text-3xl font-bold text-white">Complete</h3>
            </div>
            <p className="text-xs text-zinc-500 italic">PII mapping active</p>
          </div>
        </div>
        
        <div className="w-full">
          <DataMappingGraph profile={profile} />
        </div>

        <div className="glass-card p-8 rounded-3xl border-white/5 bg-white/5 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <FileText className="w-6 h-6 text-primary" />
              Compliance Request History
            </h2>
            <Badge variant="outline" className="bg-white/5 border-white/10 text-zinc-400">
              DPDP Section 6 Logs
            </Badge>
          </div>

          {user && <RequestList userId={user.id} />}
        </div>
      </div>
    </div>
  );
}

function RequestList({ userId }: { userId: string }) {
  const [requests, setRequests] = useState<DataRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchRequests() {
      const { data } = await supabase
        .from("data_requests")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      
      if (data) setRequests(data);
      setLoading(false);
    }
    fetchRequests();
    
    const channel = supabase
      .channel('requests-all')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'data_requests' }, () => {
        fetchRequests();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, supabase]);

  if (loading) return <div className="text-zinc-500 text-sm italic">Synchronizing...</div>;
  if (requests.length === 0) return (
    <div className="text-zinc-600 border border-dashed border-white/5 rounded-2xl p-12 text-center text-sm">
      No active requests found.
    </div>
  );

  return (
    <div className="space-y-4">
      {requests.map((req) => (
        <div key={req.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center",
              req.status === 'APPROVED' ? "bg-emerald-500/10 text-emerald-500" : 
              req.status === 'REJECTED' ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500"
            )}>
              {req.status === 'APPROVED' ? <CheckCircle2 className="w-5 h-5" /> : 
               req.status === 'REJECTED' ? <XCircle className="w-5 h-5" /> : <Loader2 className="w-5 h-5 animate-spin" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-white">{req.type} Request</p>
                <Badge variant="outline" className="text-[10px] py-0 h-4 border-white/5 text-zinc-500">
                  {req.ref_id}
                </Badge>
              </div>
              <p className="text-xs text-zinc-400">Target: {req.org_id} • {req.purpose}</p>
            </div>
          </div>
          <Badge className={cn(
            "rounded-full px-3 py-1 text-[10px]",
            req.status === 'APPROVED' ? "bg-emerald-500/20 text-emerald-500" :
            req.status === 'REJECTED' ? "bg-red-500/20 text-red-500" : "bg-blue-500/20 text-blue-500"
          )}>
            {req.status}
          </Badge>
        </div>
      ))}
    </div>
  );
}
