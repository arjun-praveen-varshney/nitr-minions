import { Sidebar } from "@/components/layout/sidebar";

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gradient-cv text-white font-aileron selection:bg-fuchsia-500/30">
      <Sidebar />
      <main className="flex-1 w-full md:pl-64 flex flex-col min-h-screen">
        <div className="flex-1 w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
