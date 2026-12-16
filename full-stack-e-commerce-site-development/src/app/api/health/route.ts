import { databaseErrorMessage, databaseIsConfigured, db } from "@/db";
import { ensureStoreSchema } from "@/db/store";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!databaseIsConfigured()) {
    return Response.json(
      { ok: false, stage: "configuration", error: "DATABASE_URL manquante dans les variables d’environnement du runtime Vercel." },
      { status: 500 },
    );
  }
  try {
    await db.execute(sql`select 1`);
    await ensureStoreSchema();
    return Response.json({ ok: true, database: "connected", schema: "ready" });
  } catch (error) {
    console.error("Healthcheck PostgreSQL", error);
    return Response.json(
      { ok: false, stage: "database", error: databaseErrorMessage(error) },
      { status: 500 },
    );
  }
}
