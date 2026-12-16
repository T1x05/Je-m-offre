import { databaseErrorMessage } from "@/db";
import { saveSettings } from "@/db/store";
import { isAuthorized, unauthorized } from "@/lib/admin-auth";
import { normalizeSettings } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  try {
    const settings = normalizeSettings(await request.json());
    await saveSettings(settings);
    return Response.json({ ok: true, storage: "server" });
  } catch (error) {
    console.error("Sauvegarde des réglages impossible", error);
    return Response.json(
      { error: databaseErrorMessage(error), storage: "local" },
      { status: 500 },
    );
  }
}
