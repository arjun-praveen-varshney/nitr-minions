import { NextRequest, NextResponse } from "next/server";
import { MongoClient } from "mongodb";

interface MongoConnectRequest {
  uri: string;
  dbName: string;
  collectionName: string;
}

export async function POST(req: NextRequest) {
  try {
    const { uri, dbName, collectionName } = (await req.json()) as MongoConnectRequest;

    if (!uri || !dbName || !collectionName) {
      return NextResponse.json(
        { success: false, error: "Missing required connection parameters" },
        { status: 400 }
      );
    }

    const client = new MongoClient(uri);
    await client.connect();

    const db = client.db(dbName);
    const collection = db.collection(collectionName);
    const documents = await collection.find({}).limit(50).toArray();

    await client.close();

    return NextResponse.json({ success: true, data: documents });
  } catch (error: unknown) {
    console.error("MongoDB Connection Error:", error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || "Failed to connect to MongoDB" },
      { status: 500 }
    );
  }
}
