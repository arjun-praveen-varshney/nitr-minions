"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { logComplianceAction } from "@/lib/compliance-logger";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Loader2, UserPlus, CheckCircle2 } from "lucide-react";
import { WavyTop, WavyBottom } from "@/components/ui/waves";
import { GlowingHexagon } from "@/components/ui/GlowingHexagon";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CITIZEN");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 1. Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role: role,
          },
        },
      });

      if (authError) {
        setError(authError.message);
        setIsLoading(false);
        return;
      }

      if (authData.user) {
        // 2. Create the user profile in our 'users' table
        // We'll rely on our DB triggers or manual insert if triggers aren't set up
        const { error: profileError } = await supabase
          .from("users")
          .insert([
            {
              id: authData.user.id,
              email: email,
              role: role,
            },
          ]);

        if (profileError && profileError.code !== "23505") { // Ignore if already exists via trigger
          console.error("Profile creation error:", profileError);
          // We don't block registration if profile fail but should log it
        }

        await logComplianceAction({
          action: "AUTH_REGISTER",
          purpose: `New ${role} account created: ${email}`,
          details: { role, email }
        });

        setIsSuccess(true);
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      }
    } catch (err: unknown) {
      setError("An unexpected error occurred. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-cv p-4 font-aileron text-white relative overflow-hidden">
        <div className="w-full max-w-md space-y-8 bg-black/40 backdrop-blur-3xl p-10 rounded-3xl border border-white/10 relative z-10 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 animate-in zoom-in duration-500" />
          </div>
          <h2 className="text-3xl font-bold text-white">Verification Sent!</h2>
          <p className="text-white/70">
            Please check your email to verify your account. Redirecting you to login...
          </p>
          <div className="pt-4">
            <Loader2 className="h-6 w-6 animate-spin text-white/40 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-cv p-4 font-aileron text-white relative overflow-hidden selection:bg-fuchsia-500/30">
      
      {/* Background Decor */}
      <div className="absolute inset-x-0 top-0 pointer-events-none z-0 w-full opacity-60">
        <WavyTop />
      </div>
      <div className="absolute inset-x-0 bottom-0 pointer-events-none z-0 w-full opacity-60">
        <WavyBottom />
      </div>
      <GlowingHexagon className="absolute -left-20 top-20 opacity-30 blur-sm pointer-events-none z-0" size={300} delay={0} />
      <GlowingHexagon className="absolute right-10 bottom-20 opacity-40 blur-[2px] pointer-events-none z-0" size={200} delay={1.5} />

      <div className="w-full max-w-md space-y-6 bg-black/40 backdrop-blur-3xl p-10 rounded-3xl border border-white/10 relative overflow-hidden z-10 shadow-[0_10px_40px_rgba(0,0,0,0.5)] my-8">
        
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150%] h-[150px] bg-[#f359d2]/20 blur-[100px] pointer-events-none" />

        <div className="relative text-center space-y-2">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 border border-white/20 mb-6 shadow-inner">
            <UserPlus className="h-8 w-8 text-[#77e4e1]" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white drop-shadow-md">
            Join Aegis
          </h2>
          <p className="text-sm text-white/70 font-light">
            Create your account to secure your data rights
          </p>
        </div>

        <form onSubmit={handleRegister} className="relative space-y-5 mt-6">
          {error && (
            <Alert variant="destructive" className="bg-red-500/10 border-red-500/50 text-red-500">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-white">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-black/20 border-white/20 text-white placeholder:text-white/40 focus:border-[#77e4e1] focus:ring-[#77e4e1]/50 h-11"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-white">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-black/20 border-white/20 text-white placeholder:text-white/40 focus:border-[#77e4e1] focus:ring-[#77e4e1]/50 h-11"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role" className="text-white">Register As</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="bg-black/20 border-white/20 text-white focus:border-[#77e4e1] focus:ring-[#77e4e1]/50 h-11">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-white/10 text-white">
                <SelectItem value="CITIZEN">Citizen (Data Principal)</SelectItem>
                <SelectItem value="ORG_ADMIN">Organization Admin</SelectItem>
                <SelectItem value="AUDITOR">Compliance Auditor</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            className="w-full h-12 bg-[#77e4e1] text-black hover:bg-[#5ac8c5] transition-all duration-300 shadow-[0_0_20px_rgba(119,228,225,0.2)] hover:shadow-[0_0_30px_rgba(119,228,225,0.4)] rounded-xl font-bold text-base mt-4"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="h-5 w-5 animate-spin rounded-full border-2 border-black border-t-transparent" />
                <span>Creating Account...</span>
              </div>
            ) : (
              "Get Started"
            )}
          </Button>
        </form>
        
        <div className="relative text-center mt-6">
          <p className="text-sm text-white/50">
            Already have an account?{" "}
            <Link href="/login" className="text-[#77e4e1] hover:underline hover:text-white transition-colors">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
