import { NextRequest, NextResponse } from "next/server";
import { Pool } from "pg";
import { createClient } from "@/utils/supabase/server";

interface PostgresEraseRequest {
  connectionString: string;
  targetTable: string;
  identifierColumn: string;
  identifierValue: string;
}

export async function POST(req: NextRequest) {
  let pool: Pool | null = null;
  try {
    const { connectionString, targetTable, identifierColumn, identifierValue } = (await req.json()) as PostgresEraseRequest;

    if (!connectionString || !targetTable || !identifierColumn || !identifierValue) {
      return NextResponse.json(
        { success: false, error: "Missing required erasure parameters" },
        { status: 400 }
      );
    }

    // 1. Execute Deletion on External PostgreSQL
    pool = new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
    });

    const safeTableName = targetTable.replace(/[^a-zA-Z0-9_]/g, "");
    const safeColumnName = identifierColumn.replace(/[^a-zA-Z0-9_]/g, "");
    const query = `DELETE FROM ${safeTableName} WHERE ${safeColumnName} = $1`;

    const { rowCount } = await pool.query(query, [identifierValue]);

    // 2. Log to internal Supabase Audit Logs
    const supabase = createClient();
    const { error: logError } = await supabase.from("audit_logs").insert({
      action: "DSAR Erasure executed on external PostgreSQL",
      details: {
        identifier: identifierValue,
        identifierColumn,
        database_url: connectionString.replace(/:[^:]+@/, ":***@"), // Redact password in logs
        table: targetTable,
        deletedCount: rowCount
      },
      current_hash: `PG_ERASE_${Date.now()}` // Mock hash for DPDP demo
    });

    if (logError) {
      console.warn("Audit logging failed:", logError);
    }

    await pool.end();

    return NextResponse.json({ 
      success: true, 
      message: rowCount ? (rowCount > 0 ? "Record deleted successfully" : "Record not found") : "Erasure command executed",
      deletedCount: rowCount
    });
  } catch (error: unknown) {
    console.error("PostgreSQL Erasure Error:", error);
    if (pool) await (pool as Pool).end();
    return NextResponse.json(
      { success: false, error: (error as Error).message || "Failed to execute PostgreSQL erasure" },
      { status: 500 }
    );
  }
}
