import { NextRequest, NextResponse } from "next/server";
import { Pool } from "pg";

interface PostgresConnectRequest {
  connectionString: string;
  targetTable: string;
}

export async function POST(req: NextRequest) {
  try {
    const { connectionString, targetTable } = (await req.json()) as PostgresConnectRequest;

    if (!connectionString || !targetTable) {
      return NextResponse.json(
        { success: false, error: "Missing required connection parameters" },
        { status: 400 }
      );
    }

    // SSL required for many managed Postgres services like Supabase or Neon
    const pool = new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
    });

    // Note: Table names cannot be parameterized in pg, so we must be very careful.
    // In a production app, we would validate the table name against a whitelist or use an ORM mapping.
    // For this DPDP platform, we'll implement a basic alphanumeric check for the hackathon.
    const safeTableName = targetTable.replace(/[^a-zA-Z0-9_]/g, "");
    const query = `SELECT * FROM ${safeTableName} LIMIT 50`;

    const { rows } = await pool.query(query);
    console.log(`Postgres Query: ${query}, Rows found: ${rows.length}`);

    await pool.end();

    return NextResponse.json({ success: true, data: rows });
  } catch (error: unknown) {
    console.error("PostgreSQL Connection Error:", error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || "Failed to connect to PostgreSQL" },
      { status: 500 }
    );
  }
}
