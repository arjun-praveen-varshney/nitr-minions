export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white tracking-tight">Organization Dashboard</h1>
      <p className="text-zinc-400">Welcome to the central control panel. As an ORG_ADMIN, you have full access to manage data records, organizational settings, and overall platform health.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
         <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-xl">
             <div className="text-zinc-400 text-sm mb-2 uppercase tracking-wide">Total Records</div>
             <div className="text-4xl font-light text-white">14,239</div>
         </div>
         <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-xl">
             <div className="text-zinc-400 text-sm mb-2 uppercase tracking-wide">Active Consent</div>
             <div className="text-4xl font-light text-blue-500">89.2%</div>
         </div>
         <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-xl">
             <div className="text-zinc-400 text-sm mb-2 uppercase tracking-wide">Pending Audits</div>
             <div className="text-4xl font-light text-orange-400">3</div>
         </div>
      </div>
    </div>
  );
}
