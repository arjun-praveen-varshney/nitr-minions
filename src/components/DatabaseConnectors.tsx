"use client"

import { useState } from "react"
import { Database, Link2, Loader2, Server, CheckCircle2, AlertCircle } from "lucide-react"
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

export function DatabaseConnectors() {
  const [isMongoLoading, setIsMongoLoading] = useState(false)
  const [isPostgresLoading, setIsPostgresLoading] = useState(false)
  const [mongoStatus, setMongoStatus] = useState<{ success?: boolean; error?: string } | null>(null)
  const [postgresStatus, setPostgresStatus] = useState<{ success?: boolean; error?: string } | null>(null)

  const handleMongoConnect = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsMongoLoading(true)
    setMongoStatus(null)
    
    const formData = new FormData(e.currentTarget)
    const payload = {
      uri: formData.get("uri"),
      dbName: formData.get("dbName"),
      collectionName: formData.get("collectionName"),
    }

    try {
      const response = await fetch("/api/connect-mongo", {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json" },
      })
      const result = await response.json()
      if (result.success) {
        setMongoStatus({ success: true })
        console.log("MongoDB Data Ingested:", result.data)
      } else {
        setMongoStatus({ success: false, error: result.error })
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
    const payload = {
      connectionString: formData.get("connectionString"),
      targetTable: formData.get("targetTable"),
    }

    try {
      const response = await fetch("/api/connect-postgres", {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json" },
      })
      const result = await response.json()
      if (result.success) {
        setPostgresStatus({ success: true })
        console.log("PostgreSQL Data Ingested:", result.data)
      } else {
        setPostgresStatus({ success: false, error: result.error })
      }
    } catch {
      setPostgresStatus({ success: false, error: "Failed to reach ingestion API" })
    } finally {
      setIsPostgresLoading(false)
    }
  }

  return (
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
                Configure Mongo Connection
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
                Configure SQL Connection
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
  )
}
