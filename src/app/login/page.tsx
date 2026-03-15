"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { logComplianceAction } from "@/lib/compliance-logger";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, AlertCircle, Loader2 } from "lucide-react";
import { WavyTop, WavyBottom } from "@/components/ui/waves";
import { GlowingHexagon } from "@/components/ui/GlowingHexagon";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setIsLoading(false);
        return;
      }

      if (data.user) {
        // Fetch the user's role from the database
        const { data: profile, error: profileError } = await supabase
          .from("users")
          .select("role")
          .eq("id", data.user.id)
          .single();

        if (profileError || !profile) {
          setError("User profile not found. Please contact an administrator.");
          setIsLoading(false);
          return;
        }

        const userRole = profile.role;
        
        await logComplianceAction({
          action: "AUTH_LOGIN",
          purpose: `User logged into ${userRole === "CITIZEN" ? "Citizen" : userRole === "AUDITOR" ? "Auditor" : "Admin"} Portal`,
        });

        // The middleware will handle redirects if they try to access the wrong section,
        // but let's send them to their primary home page.
        if (userRole === "ORG_ADMIN") router.push("/dashboard");
        else if (userRole === "AUDITOR") router.push("/audit");
        else router.push("/portal");
      }
    } catch (err: unknown) {
      setError("An unexpected error occurred. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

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
      <GlowingHexagon className="absolute top-[30%] right-[15%] opacity-70 pointer-events-none z-0" size={120} delay={3} />

      <div className="w-full max-w-md space-y-8 bg-black/40 backdrop-blur-3xl p-10 rounded-3xl border border-white/10 relative overflow-hidden z-10 shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
        
        {/* Decorative ambient light */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150%] h-[150px] bg-[#f359d2]/20 blur-[100px] pointer-events-none" />

        <div className="relative text-center space-y-2">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 border border-white/20 mb-6 shadow-inner">
            <Shield className="h-8 w-8 text-[#77e4e1]" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white drop-shadow-md">
            Aegis
          </h2>
          <p className="text-sm text-white/70 font-light">
            Sign in to access the DPDP compliance platform
          </p>
        </div>

        <form onSubmit={handleLogin} className="relative space-y-6 mt-8">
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

          <Button
            type="submit"
            className="w-full h-12 bg-white text-black hover:bg-white/90 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] rounded-xl font-bold text-base mt-4"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="h-5 w-5 animate-spin rounded-full border-2 border-black border-t-transparent" />
                <span>Authenticating...</span>
              </div>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>
        
        <div className="relative text-center mt-8 space-y-4">
          <p className="text-sm text-white/50">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-[#77e4e1] hover:underline hover:text-white transition-colors">
              Create Account
            </Link>
          </p>
          <p className="text-xs text-white/30">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
