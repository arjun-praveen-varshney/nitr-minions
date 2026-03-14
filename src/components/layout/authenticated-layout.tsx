"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { 
  LayoutDashboard, 
  ShieldAlert, 
  UserCircle, 
  LogOut, 
  Database,
  ScrollText,
  FileBarChart,
  Settings,
  Loader2,
  HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Role = "CITIZEN" | "ORG_ADMIN" | "AUDITOR";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: Role[];
}

const navItems: NavItem[] = [
  { label: "My Portal", href: "/portal", icon: UserCircle, roles: ["CITIZEN"] },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["ORG_ADMIN"] },
  { label: "Data Records", href: "/data-records", icon: Database, roles: ["ORG_ADMIN"] },
  { label: "Audit Logs", href: "/audit", icon: ScrollText, roles: ["AUDITOR"] },
  { label: "Reports", href: "/reports", icon: FileBarChart, roles: ["AUDITOR"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["CITIZEN", "ORG_ADMIN", "AUDITOR"] },
];

export function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    async function getUserRole() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data: profile, error } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .single();

      if (error || !profile) {
        console.error("Error fetching user profile:", error);
        router.push("/login");
        return;
      }

      setRole(profile.role as Role);
      setIsLoading(false);
    }

    getUserRole();
  }, [router, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-zinc-950">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const filteredNav = navItems.filter((item) => role && item.roles.includes(role));

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-950 flex flex-col items-center py-6 px-4 shrink-0">
        <div className="flex items-center gap-2 mb-10 w-full px-2">
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-100">ConsentVault</span>
        </div>

        <div className="w-full mb-6 px-2">
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Role</div>
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-md py-1.5 px-3">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  role === "ORG_ADMIN" ? "bg-orange-500" : 
                  role === "AUDITOR" ? "bg-indigo-500" : 
                  "bg-emerald-500"
                )}></div>
                <span className="text-sm font-medium text-zinc-300">{role?.replace("_", " ")}</span>
            </div>
        </div>

        <nav className="flex-1 w-full space-y-1 mt-4">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 px-2">Navigation</div>
          {filteredNav.map((link) => {
            const isActive = pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-200 group",
                  isActive
                    ? "bg-blue-600/10 text-blue-400 font-medium border border-blue-600/20"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 border border-transparent"
                )}
              >
                <Icon className={cn(
                  "h-4 w-4 transition-colors",
                  isActive ? "text-blue-400" : "text-zinc-500 group-hover:text-zinc-300"
                )} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="w-full mt-auto pt-4 border-t border-zinc-800">
           <Button 
                variant="ghost" 
                className="w-full justify-start text-zinc-400 hover:text-red-400 hover:bg-red-950/30"
                onClick={handleLogout}
            >
             <LogOut className="mr-2 h-4 w-4" />
             Log Out
           </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-zinc-950 relative">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_0%,#000_20%,transparent_100%)] pointer-events-none"></div>
          
          <header className="h-16 flex items-center justify-between px-8 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-md z-10">
              <h2 className="text-lg font-semibold text-zinc-100 capitalize">
                  {pathname.split('/')[1]?.replace('-', ' ') || 'Overview'}
              </h2>
              <div className="flex items-center gap-4">
                 <Button variant="outline" size="sm" className="bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50">
                     <HelpCircle className="h-4 w-4 mr-2" />
                     Help Center
                 </Button>
              </div>
          </header>

          <div className="flex-1 overflow-auto p-8 z-10 text-zinc-300 relative">
            <div className="max-w-5xl mx-auto w-full">
              {children}
            </div>
          </div>
      </main>
    </div>
  );
}
