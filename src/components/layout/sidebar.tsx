"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { logComplianceAction } from "@/lib/compliance-logger";
import { cn } from "@/lib/utils";
import {
  Shield,
  LayoutDashboard,
  FileText,
  LogOut,
  Menu,
  ShieldAlert,
  Settings,
  ClipboardCheck,
  AlertTriangle,
  Server,
  Lock,
  Clock,
  BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string>("CITIZEN");
  const [email, setEmail] = useState<string>("");
  const supabase = createClient();

  // Navigation links based on role
  const getNavLinks = () => {
    switch (role) {
      case "ORG_ADMIN":
        return [
          { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
          { name: "Requests", href: "/dashboard/requests", icon: ShieldAlert },
          { name: "Infrastructure", href: "/dashboard/infrastructure", icon: Server },
          { name: "Review Requests", href: "/dashboard/requests", icon: ClipboardCheck },
          { name: "Audit Ledger", href: "/audit", icon: BarChart3 },
          { name: "Settings", href: "/settings", icon: Settings },
        ];
      case "CITIZEN":
        return [
          { name: "My Footprint", href: "/portal", icon: Shield },
          { name: "Requests", href: "/portal/requests", icon: FileText },
          { name: "Consents", href: "/portal/consents", icon: Lock },
          { name: "History", href: "/portal/history", icon: Clock },
        ];
      case "AUDITOR":
        return [
          { name: "Overview", href: "/audit", icon: BarChart3 },
          { name: "Compliance Logs", href: "/audit/logs", icon: ClipboardCheck },
          { name: "Risk Reports", href: "/audit/reports", icon: AlertTriangle },
          { name: "System State", href: "/audit/state", icon: Server },
        ];
      default:
        return [];
    }
  };

  useEffect(() => {
    async function getUserData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setEmail(user.email || "");
        
        const { data: profile } = await supabase
          .from("users")
          .select("role")
          .eq("id", user.id)
          .single();
          
        if (profile) {
          setRole(profile.role);
        }
      }
    }
    getUserData();
  }, [supabase]);

  const handleLogout = async () => {
    await logComplianceAction({
      action: "AUTH_LOGOUT",
      purpose: "User terminated session",
    });
    await supabase.auth.signOut();
    router.push("/login");
  };

  const navLinks = getNavLinks();

  const SidebarContent = (
    <div className="flex h-full flex-col bg-black text-white w-64 shadow-[10px_0_30px_rgba(0,0,0,0.5)] relative overflow-hidden">
      {/* Immersive Sidebar Background Decor */}
      <svg
        viewBox="0 0 400 800"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full pointer-events-none z-0 mix-blend-screen opacity-60"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-50 100 C 50 150, 150 50, 250 100 S 450 50, 450 100
             M-50 200 C 50 250, 150 150, 250 200 S 450 150, 450 200
             M-50 300 C 50 350, 150 250, 250 300 S 450 250, 450 300
             M-50 400 C 50 450, 150 350, 250 400 S 450 350, 450 400
             M-50 500 C 50 550, 150 450, 250 500 S 450 450, 450 500
             M-50 600 C 50 650, 150 550, 250 600 S 450 550, 450 600
             M-50 700 C 50 750, 150 650, 250 700 S 450 650, 450 700"
          fill="none"
          stroke="#e8bcf0"
          strokeWidth="2"
          opacity="0.5"
        />
      </svg>
      {/* Brand */}
      <div className="flex flex-col items-center justify-center pt-8 pb-6 px-6 relative z-10 border-b-2 border-white/80 mx-4">
        <h1 
          className="text-4xl font-extrabold tracking-widest text-white leading-none drop-shadow-[0_0_15px_rgba(255,255,255,0.8)] mb-2"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          AEGIS
        </h1>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 px-2 space-y-1 overflow-y-auto relative z-10">
        {navLinks.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link key={link.name} href={link.href}>
              <span
                className={cn(
                  "flex items-center px-4 py-3 rounded-none text-sm font-medium transition-colors mb-1",
                  isActive
                    ? "bg-[#6a3478]/80 text-white border-l-2 border-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                )}
              >
                <link.icon className={cn("mr-3 h-4 w-4", isActive ? "text-white" : "text-white/60")} />
                {link.name}
              </span>
            </Link>
          );
        })}
      </div>

      {/* User Info & Actions */}
      <div className="p-4 border-t border-white/10 relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="h-9 w-9 bg-white/10 border border-white/20">
            <AvatarFallback className="text-white bg-black/40 text-xs text-zinc-100 flex items-center justify-center">
              {email ? email.substring(0, 2).toUpperCase() : "CV"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-medium text-white truncate">{email || "User"}</span>
            <span className="text-xs text-white/60 truncate">{role}</span>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10 border-white/20 bg-transparent transition-all"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block fixed inset-y-0 left-0 z-50">
        {SidebarContent}
      </aside>

      {/* Mobile Topbar & Sheet */}
      <div className="md:hidden flex items-center justify-between h-16 px-4 bg-black/40 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
        <div className="flex items-center text-white">
          <ShieldAlert className="h-6 w-6 text-[#77e4e1] mr-2" />
          <span className="font-bold">Aegis</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 bg-transparent border-0">
            {SidebarContent}
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
