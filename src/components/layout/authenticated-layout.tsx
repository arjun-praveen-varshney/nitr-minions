"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const navLinks = {
  CITIZEN: [
    { label: "My Portal", href: "/portal", icon: "user" },
    { label: "Settings", href: "/settings", icon: "settings" },
  ],
  ORG_ADMIN: [
    { label: "Dashboard", href: "/dashboard", icon: "layout-dashboard" },
    { label: "Data Records", href: "/data-records", icon: "database" },
    { label: "Settings", href: "/settings", icon: "settings" },
  ],
  AUDITOR: [
    { label: "Audit Logs", href: "/audit", icon: "scroll-text" },
    { label: "Reports", href: "/reports", icon: "file-chart" },
  ],
};

function getCookie(name: string) {
  if (typeof document === "undefined") return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift();
  return null;
}

export function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<"CITIZEN" | "ORG_ADMIN" | "AUDITOR" | null>(null);

  useEffect(() => {
    const userRole = getCookie("user_role");
    if (userRole) {
      setRole(userRole as "CITIZEN" | "ORG_ADMIN" | "AUDITOR");
    } else {
      router.push("/login"); // Fallback if no cookie
    }
  }, [router]);

  if (!role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-blue-500"></div>
      </div>
    );
  }

  const links = navLinks[role] || [];

  const handleLogout = () => {
    document.cookie = "user_role=; path=/; max-age=0";
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-950 flex flex-col items-center py-6 px-4 shrink-0">
        <div className="flex items-center gap-2 mb-10 w-full px-2">
            <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-white"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-100">ConsentVault</span>
        </div>

        <div className="w-full mb-6 px-2">
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Role</div>
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-md py-1.5 px-3">
                <div className={`w-2 h-2 rounded-full ${role === 'ORG_ADMIN' ? 'bg-orange-500' : role === 'AUDITOR' ? 'bg-indigo-500' : 'bg-emerald-500'}`}></div>
                <span className="text-sm font-medium text-zinc-300">{role}</span>
            </div>
        </div>

        <nav className="flex-1 w-full space-y-1 mt-4">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 px-2">Navigation</div>
          {links.map((link) => {
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-blue-600/10 text-blue-400 font-medium border border-blue-600/20"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 border border-transparent"
                }`}
              >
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
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-4 w-4"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
             Log Out
           </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-zinc-950 relative">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_0%,#000_20%,transparent_100%)] pointer-events-none"></div>
          
          <header className="h-16 flex items-center justify-between px-8 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-md z-10">
              <h2 className="text-lg font-semibold text-zinc-100 capitalize">
                  {pathname.split('/')[1] || 'Overview'}
              </h2>
              <div className="flex items-center gap-4">
                 <Button variant="outline" size="sm" className="bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-50">
                     Help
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
