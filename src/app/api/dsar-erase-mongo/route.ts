import { NextRequest, NextResponse } from "next/server";
import { MongoClient } from "mongodb";
import { createClient } from "@/utils/supabase/server";

interface MongoEraseRequest {
  uri: string;
  dbName: string;
  collectionName: string;
  identifierKey: string;
  identifierValue: string;
}

export async function POST(req: NextRequest) {
  let client: MongoClient | null = null;
  try {
    const { uri, dbName, collectionName, identifierKey, identifierValue } = (await req.json()) as MongoEraseRequest;

    if (!uri || !dbName || !collectionName || !identifierKey || !identifierValue) {
      return NextResponse.json(
        { success: false, error: "Missing required erasure parameters" },
        { status: 400 }
      );
    }

    // 1. Execute Deletion on External MongoDB
    client = new MongoClient(uri);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection(collectionName);
    const deleteResult = await collection.deleteOne({ [identifierKey]: identifierValue });

    // 2. Log to internal Supabase Audit Logs
    const supabase = createClient();
    const { error: logError } = await supabase.from("audit_logs").insert({
      action: "DSAR Erasure executed on external MongoDB",
      details: {
        identifier: identifierValue,
        identifierKey,
        database: dbName,
        collection: collectionName,
        deletedCount: deleteResult.deletedCount
      },
      current_hash: `MONGO_ERASE_${Date.now()}` // Mock hash for DPDP demo
    });

    if (logError) {
      console.warn("Audit logging failed:", logError);
    }

    await client.close();

    return NextResponse.json({ 
      success: true, 
      message: deleteResult.deletedCount > 0 ? "Record deleted successfully" : "Record not found",
      deletedCount: deleteResult.deletedCount
    });
  } catch (error: unknown) {
    console.error("MongoDB Erasure Error:", error);
    if (client) await (client as MongoClient).close();
    return NextResponse.json(
      { success: false, error: (error as Error).message || "Failed to execute MongoDB erasure" },
      { status: 500 }
    );
  }
}
