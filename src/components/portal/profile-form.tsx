"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  User, 
  Phone, 
  Fingerprint, 
  Briefcase, 
  ArrowRight, 
  ShieldCheck,
  Loader2,
  Database as DatabaseIcon
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { logComplianceAction } from "@/lib/compliance-logger";

interface ProfileFormProps {
  onComplete: () => void;
  userId: string;
}

export function ProfileForm({ onComplete, userId }: ProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    aadhaar: "",
    unique_id: "", // Roll No / Employee ID
    organization_name: "",
  });
  
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log("Submitting profile for user:", userId, formData);
      const { data, error } = await supabase
        .from("users")
        .update({
          full_name: formData.full_name,
          phone: formData.phone,
          aadhaar: formData.aadhaar,
          unique_id: formData.unique_id,
          organization_name: formData.organization_name,
          profile_completed: true,
        })
        .eq("id", userId)
        .select();

      if (error) {
        console.error("Supabase Error:", error);
        throw error;
      }
      
      console.log("Profile update success:", data);

      await logComplianceAction({
        action: "PROFILE_UPDATE",
        purpose: `User completed their DPDP profile: ${formData.full_name}`,
        details: { ...formData, aadhaar: "XXXX-XXXX-" + formData.aadhaar.slice(-4) } // Sanitize
      });

      toast.success("Profile fully secured!", {
        description: "Your PII discovery is now active.",
      });
      onComplete();
    } catch (error: unknown) {
      console.error("Submission catch block:", error);
      toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white tracking-tight">Complete Your <span className="text-primary italic">Profile</span></h2>
        <p className="text-zinc-400">
          Under DPDP Section 5, we require these details to discover your data footprint and enable 
          your right to manage consent across systems.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2 col-span-2 md:col-span-1">
          <Label htmlFor="full_name" className="text-zinc-400 text-xs uppercase tracking-widest font-bold">Full Legal Name</Label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <Input
              id="full_name"
              placeholder="Arjun Sharma"
              className="bg-white/5 border-white/10 pl-10 h-11 focus:border-primary/50"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({...formData, full_name: e.target.value})}
            />
          </div>
        </div>

        <div className="space-y-2 col-span-2 md:col-span-1">
          <Label htmlFor="phone" className="text-zinc-400 text-xs uppercase tracking-widest font-bold">Mobile Number</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <Input
              id="phone"
              placeholder="+91 XXXXX XXXXX"
              className="bg-white/5 border-white/10 pl-10 h-11 focus:border-primary/50"
              required
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
          </div>
        </div>

        <div className="space-y-2 col-span-2 md:col-span-1">
          <Label htmlFor="aadhaar" className="text-zinc-400 text-xs uppercase tracking-widest font-bold">Aadhaar (Last 4-Digits for Verification)</Label>
          <div className="relative">
            <Fingerprint className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <Input
              id="aadhaar"
              placeholder="XXXX XXXX 1234"
              className="bg-white/5 border-white/10 pl-10 h-11 focus:border-primary/50"
              required
              value={formData.aadhaar}
              onChange={(e) => setFormData({...formData, aadhaar: e.target.value})}
            />
          </div>
        </div>

        <div className="space-y-2 col-span-2 md:col-span-1">
          <Label htmlFor="unique_id" className="text-zinc-400 text-xs uppercase tracking-widest font-bold">Organization Unique ID (Roll No / Employee ID)</Label>
          <div className="relative">
            <Briefcase className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <Input
              id="unique_id"
              placeholder="e.g. 21BCE0452"
              className="bg-white/5 border-white/10 pl-10 h-11 focus:border-primary/50"
              required
              value={formData.unique_id}
              onChange={(e) => setFormData({...formData, unique_id: e.target.value})}
            />
          </div>
        </div>

        <div className="space-y-2 col-span-2 md:col-span-1">
          <Label htmlFor="organization_name" className="text-zinc-400 text-xs uppercase tracking-widest font-bold">Primary Organization Name</Label>
          <div className="relative">
            <DatabaseIcon className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <Input
              id="organization_name"
              placeholder="e.g. VIT University"
              className="bg-white/5 border-white/10 pl-10 h-11 focus:border-primary/50"
              required
              value={formData.organization_name}
              onChange={(e) => setFormData({...formData, organization_name: e.target.value})}
            />
          </div>
        </div>

        <div className="col-span-2 pt-4">
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 mb-6 flex gap-3">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <p className="text-xs text-zinc-400 leading-relaxed">
              <strong>Compliance Notice:</strong> Your data is encrypted using AES-256 and stored in 
              compliance with S.O.C. standards. We only use this to fetch your data shards from 
              connected organizational databases.
            </p>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 bg-white text-black hover:bg-zinc-200 font-bold gap-2 text-base"
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <>Activate Data Discovery <ArrowRight className="h-4 w-4" /></>}
          </Button>
        </div>
      </form>
    </div>
  );
}
