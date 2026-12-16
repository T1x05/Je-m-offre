import { checkAdminPassword } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body.password !== "string" || !checkAdminPassword(body.password)) {
      return Response.json({ error: "Mot de passe incorrect. Réessayez." }, { status: 401 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }
}
