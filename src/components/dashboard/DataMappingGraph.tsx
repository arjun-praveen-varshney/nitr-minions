"use client";

import { useCallback, useState, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  type NodeProps,
  type Node,
  type Edge,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Database,
  Users,
  Megaphone,
  ShieldAlert,
  ShieldCheck,
  ExternalLink,
  Edit,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { createClient } from "@/utils/supabase/client";
import { logComplianceAction } from "@/lib/compliance-logger";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Custom node                                                        */
/* ------------------------------------------------------------------ */

interface SystemNodeData extends Record<string, unknown> {
  label: string;
  icon: "crm" | "hr" | "marketing" | "database";
  fields: Array<{ name: string, priority: 'HIGH' | 'LOW' }>;
  importance: 'HIGH' | 'LOW';
}

interface UserProfile {
  id?: string;
  full_name?: string;
  phone?: string;
  aadhaar?: string;
  unique_id?: string;
  organization_name?: string;
  email?: string;
  role?: string;
}

interface DataMappingGraphProps {
  profile?: UserProfile | null;
  externalData?: any[];
}

const icons = {
  crm: Database,
  hr: Users,
  marketing: Megaphone,
  database: Database,
};

function SystemNode({ data }: NodeProps<Node<SystemNodeData>>) {
  const Icon = icons[data.icon];

  return (
    <div className={cn(
      "min-w-[220px] rounded-xl border-2 bg-black/80 backdrop-blur-xl shadow-2xl overflow-hidden cursor-pointer transition-all group",
      data.importance === 'HIGH' ? "border-red-500/50" : "border-emerald-500/30"
    )}>
      <Handle type="target" position={Position.Left} className="!w-3 !h-3 !bg-primary !border-2 !border-background" />
      <Handle type="source" position={Position.Right} className="!w-3 !h-3 !bg-primary !border-2 !border-background" />

      {/* Header */}
      <div className={cn(
        "px-4 py-3 flex items-center gap-3 relative",
        data.importance === 'HIGH' ? "bg-red-500/10" : "bg-emerald-500/10"
      )}>
        <div className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
          data.importance === 'HIGH' ? "bg-red-500/20 text-red-500" : "bg-emerald-500/20 text-emerald-500"
        )}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-0.5 flex items-center gap-1">
            {data.importance === 'HIGH' ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                Critical
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Standard
              </>
            )}
          </div>
          <div className="text-sm font-bold text-white tracking-tight">{data.label}</div>
        </div>
        <ExternalLink className="absolute top-4 right-4 w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors" />
      </div>

      {/* Fields */}
      <div className="p-3 space-y-2 bg-black/40">
        {data.fields.map((field, idx) => (
          <div 
            key={idx}
            className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-white/5 text-xs text-zinc-400 group-hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-1.5">
              {field.priority === "HIGH" ? (
                <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              )}
              <span>{field.name}</span>
            </div>
            <Badge 
              variant={field.priority === "HIGH" ? "destructive" : "secondary"}
              className={cn(
                "text-[9px] px-1.5 py-0 border-none",
                field.priority === "HIGH" ? "bg-red-500/10 text-red-500" : "bg-emerald-500/10 text-emerald-500"
              )}
            >
              {field.priority === "HIGH" ? "PII" : "SAFE"}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Graph data                                                         */
/* ------------------------------------------------------------------ */

const nodeTypes = { system: SystemNode };

/* ------------------------------------------------------------------ */
/*  Discovery Engine (Simulated)                                       */
/* ------------------------------------------------------------------ */

const generateDiscoveredNodes = (profile: UserProfile): Node<SystemNodeData>[] => {
  const nodes: Node<SystemNodeData>[] = [];
  
  // Extract external data flags if available
  const externalData = (profile as any)?.externalData || [];
  const hasExternalAadhaar = externalData.some((d: any) => d.aadhaar || d.principal_aadhaar);
  const hasExternalPhone = externalData.some((d: any) => d.phone || d.mobile);
  const hasExternalUniqueId = externalData.some((d: any) => d.unique_id || d.employee_id);
  const hasExternalEmail = externalData.some((d: any) => d.email || d.principal_email);
  
  // Base Node: Core Auth (always exists for logged in users)
  nodes.push({
    id: 'central',
    type: 'system',
    position: { x: 400, y: 250 },
    data: { 
      label: profile?.organization_name ? `${profile.organization_name} IDP` : 'Core Auth System', 
      icon: "crm",
      fields: [
        { name: 'Email', priority: 'HIGH' },
        { name: 'Identity Token', priority: 'HIGH' }
      ],
      importance: 'HIGH'
    },
  });

  // Discovery based on Aadhaar/Phone
  if (profile?.aadhaar || profile?.phone || hasExternalAadhaar || hasExternalPhone) {
    nodes.push({
      id: 'support',
      type: 'system',
      position: { x: 100, y: 100 },
      data: { 
        label: 'Customer Support', 
        icon: "crm",
        fields: [
          { name: 'Phone', priority: 'HIGH' },
          { name: 'Chat Logs', priority: 'LOW' }
        ],
        importance: (profile?.aadhaar || hasExternalAadhaar) ? 'HIGH' : 'LOW'
      },
    });
  }

  // Discovery based on Org ID (unique_id)
  if (profile?.unique_id || hasExternalUniqueId) {
    nodes.push({
      id: 'hr',
      type: 'system',
      position: { x: 700, y: 100 },
      data: { 
        label: 'HR Portal', 
        icon: "hr",
        fields: [
          { name: 'Employee ID', priority: 'HIGH' },
          { name: 'Salary Shards', priority: 'HIGH' },
          { name: 'Tax Records', priority: 'HIGH' }
        ],
        importance: 'HIGH'
      },
    });
  }

  // Discovery based on Aadhaar (High Priority Financial)
  if (profile?.aadhaar || hasExternalAadhaar) {
    nodes.push({
      id: 'bank',
      type: 'system',
      position: { x: 700, y: 350 },
      data: { 
        label: 'Axis Bank Corp', 
        icon: "crm",
        fields: [
          { name: 'K.Y.C. Records', priority: 'HIGH' },
          { name: 'Transaction History', priority: 'HIGH' },
          { name: 'Aadhaar Link Status', priority: 'HIGH' }
        ],
        importance: 'HIGH'
      },
    });

    nodes.push({
      id: 'gas',
      type: 'system',
      position: { x: 100, y: 350 },
      data: { 
        label: 'Gas Utility Agency', 
        icon: "crm",
        fields: [
          { name: 'L.P.G. ID', priority: 'HIGH' },
          { name: 'Subsidy Ledger', priority: 'LOW' }
        ],
        importance: 'LOW'
      },
    });
  }

  // Discovery based on Phone (Telecom)
  if (profile?.phone || hasExternalPhone) {
    nodes.push({
      id: 'telecom',
      type: 'system',
      position: { x: 400, y: -50 },
      data: { 
        label: 'Airtel Telematics', 
        icon: "marketing",
        fields: [
          { name: 'C.D.R. Logs', priority: 'HIGH' },
          { name: 'Location Data', priority: 'HIGH' },
          { name: 'Billing Info', priority: 'LOW' }
        ],
        importance: 'HIGH'
      },
    });
  }

  // Discovery based on External Ingested Data (Admin Discovery)
  if (profile?.role !== 'CITIZEN' && (profile as any)?.externalData?.length > 0) {
    nodes.push({
      id: 'internal-gateway',
      type: 'system',
      position: { x: 400, y: 500 },
      data: { 
        label: 'Ingested Connections', 
        icon: "database",
        fields: [
          { name: 'Live Records', priority: 'HIGH' },
          { name: 'Schema Maps', priority: 'LOW' }
        ],
        importance: 'HIGH'
      },
    });
  }

  return nodes;
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function DataMappingGraph({ profile, externalData }: DataMappingGraphProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<SystemNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  // Initialize graph based on profile
  useEffect(() => {
    if (profile) {
      const profileWithData = { ...profile, externalData };
      const discoveredNodes = generateDiscoveredNodes(profileWithData as any);
      setNodes(discoveredNodes);
      
      // Generate relevant edges
      const discoveryEdges: Edge[] = [];
      const addEdge = (target: string) => discoveryEdges.push({ 
        id: `c-${target}`, 
        source: 'central', 
        target, 
        animated: true,
        style: { stroke: '#3b82f6', strokeWidth: 2 } 
      });

      if (discoveredNodes.some(n => n.id === 'support')) addEdge('support');
      if (discoveredNodes.some(n => n.id === 'hr')) addEdge('hr');
      if (discoveredNodes.some(n => n.id === 'marketing')) addEdge('marketing');
      if (discoveredNodes.some(n => n.id === 'bank')) addEdge('bank');
      if (discoveredNodes.some(n => n.id === 'telecom')) addEdge('telecom');
      if (discoveredNodes.some(n => n.id === 'gas')) addEdge('gas');
      if (discoveredNodes.some(n => n.id === 'internal-gateway')) addEdge('internal-gateway');
      
      setEdges(discoveryEdges);
    }
  }, [profile, externalData, setNodes, setEdges]);
  const [selectedNode, setSelectedNode] = useState<Node<SystemNodeData> | null>(null);
  const [requestStatus, setRequestStatus] = useState<'idle' | 'pending' | 'confirmed'>('idle');
  const [lastRefId, setLastRefId] = useState<string | null>(null);
  const supabase = createClient();
  const [purpose, setPurpose] = useState("");

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node as Node<SystemNodeData>);
    setRequestStatus('idle');
  }, []);

  const handleAction = async (actionType: string) => {
    if (!profile) return;
    setRequestStatus('pending');
    
    const requestId = `REQ-${Math.floor(Math.random() * 1000000)}`;

    try {
      const mappedDetails = selectedNode?.data.fields.map(f => {
        const fieldName = f.name.toLowerCase();
        let value = "N/A";
        
        if (fieldName.includes("email")) value = profile.email || "N/A";
        else if (fieldName.includes("aadhaar")) value = profile.aadhaar ? `XXXX-XXXX-${profile.aadhaar.slice(-4)}` : "N/A";
        else if (fieldName.includes("phone") || fieldName.includes("mobile")) value = profile.phone || "N/A";
        else if (fieldName.includes("id") || fieldName.includes("employee")) value = profile.unique_id || "N/A";
        else if (fieldName.includes("name")) value = profile.full_name || "N/A";
        
        return { ...f, value };
      });

      // 1. Create Data Request
      const { error: reqError } = await supabase
        .from("data_requests")
        .insert([{
          ref_id: requestId,
          user_id: profile.id,
          org_id: selectedNode?.id,
          type: actionType,
          purpose: purpose,
          status: 'PENDING',
          details: mappedDetails
        }]);

      if (reqError) throw reqError;

      // 2. Log compliance action
      await logComplianceAction({
        action: `REQUEST_${actionType.toUpperCase()}` as any,
        target_org: selectedNode?.data.label,
        purpose: purpose,
        ref_id: requestId,
        details: mappedDetails
      });

      setLastRefId(requestId);
      setRequestStatus('confirmed');
      toast.success(`${actionType} request submitted successfully!`, {
        description: `Reference ID: ${requestId}. The organization has been notified.`,
      });
      
      setTimeout(() => {
        setSelectedNode(null);
        setRequestStatus('idle');
        setPurpose("");
      }, 3000);
    } catch (err) {
      console.error(err);
      toast.error("Submission failed", { description: "Compliance server unreachable." });
      setRequestStatus('idle');
    }
  };

  return (
    <div className="relative w-full">
      <div className="glass-card rounded-2xl p-6 bg-black/40 border-white/5 backdrop-blur-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">Your PII Footprint</h2>
            <p className="text-sm text-zinc-400">
              Interactive map of organizations currently processing your sensitive data.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[10px] uppercase tracking-wider font-bold">
            <span className="flex items-center gap-1.5 text-red-500">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              High Risk
            </span>
            <span className="flex items-center gap-1.5 text-emerald-500">
              <span className="w-2 h-2 bg-emerald-500 rounded-full" />
              Low Risk
            </span>
          </div>
        </div>

        <div className="h-[500px] rounded-xl overflow-hidden border border-white/10 bg-black/20">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            fitView
            fitViewOptions={{ padding: 0.3 }}
            proOptions={{ hideAttribution: true }}
            minZoom={0.5}
            maxZoom={1.5}
          >
            <Background variant={BackgroundVariant.Lines} gap={40} size={1} color="rgba(255,255,255,0.05)" />
            <Controls className="!bg-black/50 !border-white/10 !rounded-lg" />
          </ReactFlow>
        </div>
      </div>

      {/* Action Modal */}
      <Dialog open={!!selectedNode} onOpenChange={(open) => !open && setSelectedNode(null)}>
        <DialogContent className="bg-zinc-950 border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <Database className="w-6 h-6 text-primary" />
              {selectedNode?.data.label}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              You are managing your data rights for this organization.
            </DialogDescription>
          </DialogHeader>

          {requestStatus === 'confirmed' ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 animate-in zoom-in duration-500">
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                <CheckCircle2 className="w-12 h-12 text-emerald-500" />
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold text-white tracking-tight">Request Logged</h3>
                <p className="text-xs text-emerald-500/70 font-mono uppercase tracking-widest">Verification ID: {lastRefId || 'PROCESSING'}</p>
                <p className="text-sm text-zinc-400 mt-4 leading-relaxed px-6">
                  Your request has been immutably hashed and queued for the {selectedNode?.data.label} data steward.
                </p>
              </div>
              <Button 
                onClick={() => {
                  setSelectedNode(null);
                  setRequestStatus('idle');
                }}
                className="mt-6 bg-white text-black hover:bg-zinc-200 px-8"
              >
                Close Portal
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-4 my-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                  <p className="text-xs font-bold text-zinc-500 uppercase">Shared Data Fields</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedNode?.data.fields.map(f => (
                      <Badge 
                        key={f.name} 
                        variant="outline" 
                        className={cn(
                          "bg-black/40 border-white/5",
                          f.priority === 'HIGH' ? "text-red-400 border-red-500/20" : "text-emerald-400 border-emerald-500/20"
                        )}
                      >
                        {f.name} {f.priority === 'HIGH' && "!"}
                      </Badge>
                    ))}
                  </div>
                </div>

                  <div className="space-y-4 pt-2">
                    <Label className="text-xs text-zinc-500 uppercase font-bold">Purpose of Request (DPDP Compliance)</Label>
                    <Select value={purpose} onValueChange={setPurpose}>
                      <SelectTrigger className="bg-white/5 border-white/10 text-white">
                        <SelectValue placeholder="Select legitimate purpose..." />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-white/10 text-white">
                        <SelectItem value="CONSENT_WITHDRAWAL">Withdrawal of Consent</SelectItem>
                        <SelectItem value="DATA_PORTABILITY">Exercising Right to Portability</SelectItem>
                        <SelectItem value="INACCURACY_CORRECTION">Correction of Inaccurate Data</SelectItem>
                        <SelectItem value="LEGAL_OBLIGATION">Legal/Regulatory Obligation</SelectItem>
                        <SelectItem value="DEATH_OF_PRINCIPAL">Nominee Access (Deceased Principle)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <Button 
                      variant="outline" 
                      className="justify-start gap-3 h-14 bg-white/5 border-white/10 hover:bg-white/10"
                      disabled={requestStatus === 'pending' || !purpose}
                      onClick={() => handleAction('Access')}
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                        <ExternalLink className="w-4 h-4 text-blue-500" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold">Request Access</p>
                        <p className="text-[10px] text-zinc-500">Receive a copy of your stored data.</p>
                      </div>
                    </Button>

                    <Button 
                      variant="outline" 
                      className="justify-start gap-3 h-14 bg-white/5 border-white/10 hover:bg-white/10"
                      disabled={requestStatus === 'pending' || !purpose}
                      onClick={() => handleAction('Rectification')}
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                        <Edit className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold">Request Correction</p>
                        <p className="text-[10px] text-zinc-500">Correct inaccurate or outdated info.</p>
                      </div>
                    </Button>

                    <Button 
                      variant="outline" 
                      className="justify-start gap-3 h-14 border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-500"
                      disabled={requestStatus === 'pending' || !purpose}
                      onClick={() => handleAction('Erasure')}
                    >
                      <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold">Right to be Forgotten</p>
                        <p className="text-[10px] text-red-500/60">Permanently delete your data.</p>
                      </div>
                    </Button>
                </div>
              </div>

              <DialogFooter>
                <Button variant="ghost" onClick={() => setSelectedNode(null)} className="text-zinc-500">
                  Cancel
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
