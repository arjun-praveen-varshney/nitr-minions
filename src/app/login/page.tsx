"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CITIZEN");
  const [isLoading, setIsLoading] = useState(false);

  const handleDemoLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    // For the demo, we set a cookie directly so the middleware can pick it up.
    // In a real application, Supabase would handle the session and tokens.
    document.cookie = `user_role=${role}; path=/; max-age=86400`; // valid for 1 day

    // Redirect based on role
    if (role === "ORG_ADMIN") {
      router.push("/dashboard");
    } else if (role === "AUDITOR") {
      router.push("/audit");
    } else {
      router.push("/portal");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4 font-sans text-zinc-50">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
      
      <Card className="z-10 w-full max-w-md border-zinc-800 bg-zinc-950/50 backdrop-blur-xl shadow-2xl">
        <CardHeader className="space-y-1">
          <div className="mb-4 flex items-center gap-2">
             <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
             </div>
             <CardTitle className="text-2xl font-bold tracking-tight text-zinc-100">ConsentVault</CardTitle>
          </div>
          <CardDescription className="text-zinc-400">
            Secure access to the DPDP compliance platform. Identify your role to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleDemoLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-zinc-300">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="demo@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-zinc-900/50 border-zinc-800 text-zinc-100 focus-visible:ring-blue-600 focus-visible:ring-offset-zinc-950 transition-colors"
                autoComplete="email"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-zinc-300">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                required
                onChange={(e) => setPassword(e.target.value)}
                className="bg-zinc-900/50 border-zinc-800 text-zinc-100 focus-visible:ring-blue-600 focus-visible:ring-offset-zinc-950 transition-colors"
                autoComplete="current-password"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role" className="text-zinc-300">Simulate Role (Demo)</Label>
              <Select value={role} onValueChange={(val) => setRole(val || "CITIZEN")}>
                <SelectTrigger id="role" className="bg-zinc-900/50 border-zinc-800 text-zinc-100 focus:ring-blue-600 focus:ring-offset-zinc-950 transition-colors">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
                  <SelectItem value="CITIZEN" className="focus:bg-zinc-800 focus:text-blue-400">CITIZEN - Portal Access</SelectItem>
                  <SelectItem value="ORG_ADMIN" className="focus:bg-zinc-800 focus:text-blue-400">ORG_ADMIN - Dashboard</SelectItem>
                  <SelectItem value="AUDITOR" className="focus:bg-zinc-800 focus:text-blue-400">AUDITOR - Audit Logs</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium tracking-wide transition-all shadow-lg shadow-blue-900/20"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white"></div>
                  Authenticating...
                </div>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center border-t border-zinc-800/60 pt-6">
          <p className="text-xs text-zinc-500 text-center uppercase tracking-wider">
            Data Protection & Privacy Dashboard
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
