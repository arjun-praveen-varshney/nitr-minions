import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { DatabaseConnectors } from "@/components/DatabaseConnectors"

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-100 tracking-tight">Organization Dashboard</h1>
        <p className="text-zinc-400 mt-1">Manage data privacy and DPDP compliance operations.</p>
      </div>

      <DatabaseConnectors />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-zinc-900/40 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-zinc-400">Total Records</CardTitle>
            <CardDescription className="text-2xl font-bold text-zinc-100">1,284</CardDescription>
          </CardHeader>
        </Card>
        <Card className="bg-zinc-900/40 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-zinc-400">Active DSARs</CardTitle>
            <CardDescription className="text-2xl font-bold text-zinc-100">12</CardDescription>
          </CardHeader>
        </Card>
        <Card className="bg-zinc-900/40 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-zinc-400">Risk Score</CardTitle>
            <CardDescription className="text-2xl font-bold text-emerald-500">LOW</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  )
}
