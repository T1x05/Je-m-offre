import { databaseErrorMessage } from "@/db";
import { getStoreSnapshot } from "@/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(await getStoreSnapshot());
  } catch (error) {
    console.error("Lecture de la boutique impossible", error);
    return Response.json({ error: databaseErrorMessage(error) }, { status: 500 });
  }
}
