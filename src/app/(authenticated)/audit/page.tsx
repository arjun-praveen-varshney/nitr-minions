export default function AuditPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white tracking-tight">Compliance Audit Logs</h1>
      <p className="text-zinc-400">Welcome to the Auditor view. As an AUDITOR, you can review immutable logs to ensure organizational compliance with DPDP regulations.</p>
      
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden mt-8">
         <table className="w-full text-sm text-left text-zinc-400">
             <thead className="bg-zinc-950/50 text-xs text-zinc-500 uppercase">
                 <tr>
                     <th className="px-6 py-4 font-medium">Timestamp</th>
                     <th className="px-6 py-4 font-medium">Action</th>
                     <th className="px-6 py-4 font-medium">Entity ID</th>
                     <th className="px-6 py-4 font-medium">Verification</th>
                 </tr>
             </thead>
             <tbody className="divide-y divide-zinc-800/50">
                 <tr className="hover:bg-zinc-800/30 transition-colors">
                     <td className="px-6 py-4">2026-03-14 10:23:15</td>
                     <td className="px-6 py-4 text-zinc-300">CONSENT_REVOKED</td>
                     <td className="px-6 py-4 font-mono text-xs">usr_94f8d2...</td>
                     <td className="px-6 py-4"><span className="text-emerald-400 font-mono">Verified</span></td>
                 </tr>
                 <tr className="hover:bg-zinc-800/30 transition-colors">
                     <td className="px-6 py-4">2026-03-14 09:15:02</td>
                     <td className="px-6 py-4 text-zinc-300">DATA_ACCESSED</td>
                     <td className="px-6 py-4 font-mono text-xs">org_admin_2</td>
                     <td className="px-6 py-4"><span className="text-emerald-400 font-mono">Verified</span></td>
                 </tr>
                 <tr className="hover:bg-zinc-800/30 transition-colors">
                     <td className="px-6 py-4">2026-03-13 18:45:33</td>
                     <td className="px-6 py-4 text-zinc-300">POLICY_UPDATED</td>
                     <td className="px-6 py-4 font-mono text-xs">sys_system_1</td>
                     <td className="px-6 py-4"><span className="text-emerald-400 font-mono">Verified</span></td>
                 </tr>
             </tbody>
         </table>
      </div>
    </div>
  );
}
