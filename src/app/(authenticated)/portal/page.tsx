export default function PortalPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white tracking-tight">Citizen Privacy Portal</h1>
      <p className="text-zinc-400">Welcome to your personal data control center. As a CITIZEN, you can view your data, manage consent, and exercise your privacy rights.</p>
      
      <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-8 mt-8">
          <h2 className="text-xl font-semibold text-white mb-4">Your Data at a Glance</h2>
          <div className="space-y-4">
             <div className="flex justify-between items-center py-3 border-b border-zinc-800/50">
                <span className="text-zinc-300">Basic Profile</span>
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium">Consented</span>
             </div>
             <div className="flex justify-between items-center py-3 border-b border-zinc-800/50">
                <span className="text-zinc-300">Financial Records</span>
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium">Consented</span>
             </div>
             <div className="flex justify-between items-center py-3">
                <span className="text-zinc-300">Location History</span>
                <span className="px-3 py-1 bg-red-500/10 text-red-400 rounded-full text-xs font-medium">Revoked</span>
             </div>
          </div>
      </div>
    </div>
  );
}
