"use client"

import { useState } from "react"
import { Database, Link2, Loader2, Server, CheckCircle2, AlertCircle } from "lucide-react"
import { logComplianceAction } from "@/lib/compliance-logger"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function DatabaseConnectors({ onDataIngested }: { onDataIngested?: (data: any[]) => void }) {
  const [isMongoLoading, setIsMongoLoading] = useState(false)
  const [isPostgresLoading, setIsPostgresLoading] = useState(false)
  const [mongoStatus, setMongoStatus] = useState<{ success?: boolean; error?: string } | null>(null)
  const [postgresStatus, setPostgresStatus] = useState<{ success?: boolean; error?: string } | null>(null)

  // Data state
  const [mongoData, setMongoData] = useState<Record<string, unknown>[]>([])
  const [postgresData, setPostgresData] = useState<Record<string, unknown>[]>([])
  
  // Connection context for erasures
  const [mongoConfig, setMongoConfig] = useState<Record<string, string> | null>(null)
  const [pgConfig, setPgConfig] = useState<Record<string, string> | null>(null)

  const [erasingId, setErasingId] = useState<string | null>(null)

  const handleMongoConnect = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsMongoLoading(true)
    setMongoStatus(null)
    
    const formData = new FormData(e.currentTarget)
    const config = {
      uri: formData.get("uri") as string,
      dbName: formData.get("dbName") as string,
      collectionName: formData.get("collectionName") as string,
    }

    try {
      const response = await fetch("/api/connect-mongo", {
        method: "POST",
        body: JSON.stringify(config),
        headers: { "Content-Type": "application/json" },
      })
      const result = await response.json()
      if (result.success) {
        setMongoStatus({ success: true })
        setMongoData(result.data)
        onDataIngested?.(result.data)
        setMongoConfig(config)
        await logComplianceAction({
          action: "DB_CONNECT_SUCCESS",
          target_org: "MongoDB Atlas",
          purpose: `Ingested data from ${config.dbName}.${config.collectionName}`,
          details: { db: config.dbName, collection: config.collectionName }
        });
      } else {
        setMongoStatus({ success: false, error: result.error })
        await logComplianceAction({
          action: "DB_CONNECT_FAILURE",
          target_org: "MongoDB Atlas",
          purpose: `Connection failed: ${result.error}`,
          details: { error: result.error }
        });
      }
    } catch {
      setMongoStatus({ success: false, error: "Failed to reach ingestion API" })
    } finally {
      setIsMongoLoading(false)
    }
  }

  const handlePostgresConnect = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsPostgresLoading(true)
    setPostgresStatus(null)

    const formData = new FormData(e.currentTarget)
    const config = {
      connectionString: formData.get("connectionString") as string,
      targetTable: formData.get("targetTable") as string,
    }

    try {
      const response = await fetch("/api/connect-postgres", {
        method: "POST",
        body: JSON.stringify(config),
        headers: { "Content-Type": "application/json" },
      })
      const result = await response.json()
      if (result.success) {
        setPostgresStatus({ success: true })
        setPostgresData(result.data)
        setPgConfig(config)
        await logComplianceAction({
          action: "DB_CONNECT_SUCCESS",
          target_org: "PostgreSQL",
          purpose: `Ingested data from table: ${config.targetTable}`,
          details: { table: config.targetTable }
        });
      } else {
        setPostgresStatus({ success: false, error: result.error })
        await logComplianceAction({
          action: "DB_CONNECT_FAILURE",
          target_org: "PostgreSQL",
          purpose: `SQL Connection failed: ${result.error}`,
          details: { error: result.error }
        });
      }
    } catch {
      setPostgresStatus({ success: false, error: "Failed to reach ingestion API" })
    } finally {
      setIsPostgresLoading(false)
    }
  }

  const handleEraseMongo = async (id: string, email: string) => {
    if (!mongoConfig || !confirm(`Permanently erase data for ${email}?`)) return
    
    setErasingId(id)
    try {
      const response = await fetch("/api/dsar-erase-mongo", {
        method: "POST",
        body: JSON.stringify({
          ...mongoConfig,
          identifierKey: "email", // Defaulting to email for hackathon demo
          identifierValue: email
        }),
        headers: { "Content-Type": "application/json" },
      })
      const result = await response.json()
      if (result.success) {
        setMongoData(prev => prev.filter(item => item._id !== id))
        await logComplianceAction({
          action: "REQUEST_ERASURE",
          target_org: "MongoDB Atlas",
          purpose: `DSAR Erasure completed for ${email}`,
          details: { id, email }
        });
        alert("DSAR Erasure Successful and logged to Audit Vault.")
      } else {
        alert("Erasure failed: " + result.error)
      }
    } catch {
      alert("Network error during erasure")
    } finally {
      setErasingId(null)
    }
  }

  const handleErasePg = async (id: string | number, email: string) => {
    if (!pgConfig || !confirm(`Permanently erase data for ${email}?`)) return
    
    setErasingId(String(id))
    try {
      const response = await fetch("/api/dsar-erase-postgres", {
        method: "POST",
        body: JSON.stringify({
          ...pgConfig,
          identifierColumn: "email",
          identifierValue: email
        }),
        headers: { "Content-Type": "application/json" },
      })
      const result = await response.json()
      if (result.success) {
        setPostgresData(prev => prev.filter(item => (item.id || item.email) !== id))
        await logComplianceAction({
          action: "REQUEST_ERASURE",
          target_org: "PostgreSQL",
          purpose: `SQL DSAR Erasure completed for ${email}`,
          details: { id, email }
        });
        alert("DSAR Erasure Successful and logged to Audit Vault.")
      } else {
        alert("Erasure failed: " + result.error)
      }
    } catch {
      alert("Network error during erasure")
    } finally {
      setErasingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* MongoDB Card */}
        <Card className="bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-all group overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Database size={80} />
          </div>
          <CardHeader>
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-2">
              <Database className="text-emerald-500 h-5 w-5" />
            </div>
            <CardTitle className="text-zinc-100 uppercase tracking-tight text-sm font-bold">Inquiry Engine</CardTitle>
            <CardDescription>Connect MongoDB Atlas to map PII data and handle DSAR erasures.</CardDescription>
          </CardHeader>
          <CardContent>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white">
                  {mongoData.length > 0 ? "Update Mongo Connection" : "Configure Mongo Connection"}
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100">
                <form onSubmit={handleMongoConnect}>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5 text-emerald-500" />
                      Connect MongoDB Atlas
                    </DialogTitle>
                    <DialogDescription>
                      Enter your Atlas connection string to begin real-time data ingestion.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-6">
                    <div className="space-y-2">
                      <Label htmlFor="uri">Connection URI</Label>
                      <Input id="uri" name="uri" placeholder="mongodb+srv://..." required className="bg-zinc-900 border-zinc-800" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="dbName">Database Name</Label>
                        <Input id="dbName" name="dbName" placeholder="e.g. production" required className="bg-zinc-900 border-zinc-800" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="collectionName">Collection</Label>
                        <Input id="collectionName" name="collectionName" placeholder="e.g. users" required className="bg-zinc-900 border-zinc-800" />
                      </div>
                    </div>
                    {mongoStatus && (
                      <Alert className={mongoStatus.success ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-500" : "bg-red-500/10 border-red-500/50 text-red-500"}>
                        {mongoStatus.success ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                        <AlertDescription>
                          {mongoStatus.success ? "Connection established and collection synced." : mongoStatus.error}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={isMongoLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white w-full sm:w-auto">
                      {isMongoLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Link2 className="mr-2 h-4 w-4" />}
                      Connect & Sync
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* PostgreSQL Card */}
        <Card className="bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-all group overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Server size={80} />
          </div>
          <CardHeader>
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center mb-2">
              <Server className="text-blue-500 h-5 w-5" />
            </div>
            <CardTitle className="text-zinc-100 uppercase tracking-tight text-sm font-bold">Relational Mapper</CardTitle>
            <CardDescription>Connect PostgreSQL systems to audit relational user identifiers.</CardDescription>
          </CardHeader>
          <CardContent>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white">
                  {postgresData.length > 0 ? "Update SQL Connection" : "Configure SQL Connection"}
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100">
                <form onSubmit={handlePostgresConnect}>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Server className="h-5 w-5 text-blue-500" />
                      Connect PostgreSQL
                    </DialogTitle>
                    <DialogDescription>
                      Specify your SQL connection string to map relational tables.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-6">
                    <div className="space-y-2">
                      <Label htmlFor="connectionString">Connection String</Label>
                      <Input id="connectionString" name="connectionString" placeholder="postgres://user:pass@host:port/db" required className="bg-zinc-900 border-zinc-800" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="targetTable">Target Table</Label>
                      <Input id="targetTable" name="targetTable" placeholder="e.g. customers" required className="bg-zinc-900 border-zinc-800" />
                    </div>
                    {postgresStatus && (
                      <Alert className={postgresStatus.success ? "bg-blue-500/10 border-blue-500/50 text-blue-500" : "bg-red-500/10 border-red-500/50 text-red-500"}>
                        {postgresStatus.success ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                        <AlertDescription>
                          {postgresStatus.success ? "Successfully connected to table." : postgresStatus.error}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={isPostgresLoading} className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
                      {isPostgresLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Link2 className="mr-2 h-4 w-4" />}
                      Connect & Sync
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>

      {/* Ingested Content Display */}
      {(mongoData.length > 0 || postgresData.length > 0) && (
        <Card className="bg-zinc-950 border-zinc-800 shadow-2xl">
          <CardHeader className="border-b border-zinc-800/50">
            <CardTitle className="text-zinc-100 flex items-center gap-2">
              <CheckCircle2 className="text-emerald-500 h-5 w-5" />
              Live Data Ingested
            </CardTitle>
            <CardDescription>
              Displaying PII markers found in external databases.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-zinc-900/50 text-zinc-400 border-b border-zinc-800">
                    <th className="px-6 py-4 font-medium uppercase tracking-wider">Source</th>
                    <th className="px-6 py-4 font-medium uppercase tracking-wider">Identifier (Email)</th>
                    <th className="px-6 py-4 font-medium uppercase tracking-wider">Metadata</th>
                    <th className="px-6 py-4 font-medium uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {mongoData.map((doc, i) => (
                    <tr key={`mongo-${i}`} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-medium text-emerald-500 flex items-center gap-2">
                        <Database className="h-3 w-3" /> MongoDB
                      </td>
                      <td className="px-6 py-4 text-zinc-100">{(doc.email as string) || "N/A"}</td>
                      <td className="px-6 py-4 text-zinc-400">
                        <span className="text-xs bg-zinc-800 px-2 py-1 rounded">ID: {doc._id as string}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                          onClick={() => handleEraseMongo(doc._id as string, doc.email as string)}
                          disabled={erasingId === doc._id}
                        >
                          {erasingId === doc._id ? <Loader2 className="h-3 w-3 animate-spin" /> : "Erase DSAR"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {postgresData.map((row, i) => (
                    <tr key={`pg-${i}`} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-medium text-blue-500 flex items-center gap-2">
                        <Server className="h-3 w-3" /> Postgres
                      </td>
                      <td className="px-6 py-4 text-zinc-100">{(row.email as string) || "N/A"}</td>
                      <td className="px-6 py-4 text-zinc-400">
                         <span className="text-xs bg-zinc-800 px-2 py-1 rounded">Row Index: {i}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                          onClick={() => handleErasePg((row.id || row.email) as string | number, row.email as string)}
                          disabled={erasingId === String(row.id || row.email)}
                        >
                          {erasingId === String(row.id || row.email) ? <Loader2 className="h-3 w-3 animate-spin" /> : "Erase DSAR"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
