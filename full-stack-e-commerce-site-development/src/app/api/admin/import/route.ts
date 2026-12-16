import { databaseErrorMessage } from "@/db";
import { replaceStore } from "@/db/store";
import { isAuthorized, unauthorized } from "@/lib/admin-auth";
import { normalizeSnapshot } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  try {
    const snapshot = normalizeSnapshot(await request.json());
    if (!snapshot) return Response.json({ error: "Ce fichier JSON ne contient pas un catalogue valide." }, { status: 400 });
    await replaceStore(snapshot);
    return Response.json({ ok: true, count: snapshot.products.length, storage: "server" });
  } catch (error) {
    console.error("Import impossible", error);
    return Response.json({ error: databaseErrorMessage(error), storage: "local" }, { status: 500 });
  }
}
