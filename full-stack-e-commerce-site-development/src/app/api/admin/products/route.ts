import { eq } from "drizzle-orm";
import { databaseErrorMessage, db } from "@/db";
import { products } from "@/db/schema";
import { ensureStoreSchema, productValues } from "@/db/store";
import { isAuthorized, unauthorized } from "@/lib/admin-auth";
import { normalizeProduct } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  try {
    const product = normalizeProduct(await request.json());
    if (!product) return Response.json({ error: "Titre, prix, catégorie et image sont obligatoires." }, { status: 400 });
    await ensureStoreSchema();
    const values = productValues(product);
    await db.insert(products).values(values).onConflictDoUpdate({ target: products.id, set: values });
    return Response.json({ ok: true, product, storage: "server" });
  } catch (error) {
    console.error("Sauvegarde produit impossible", error);
    return Response.json({ error: databaseErrorMessage(error), storage: "local" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  try {
    const body = (await request.json()) as { id?: unknown };
    if (typeof body.id !== "string" || !body.id) {
      return Response.json({ error: "Article introuvable." }, { status: 400 });
    }
    await ensureStoreSchema();
    await db.delete(products).where(eq(products.id, body.id));
    return Response.json({ ok: true, storage: "server" });
  } catch (error) {
    console.error("Suppression produit impossible", error);
    return Response.json({ error: databaseErrorMessage(error), storage: "local" }, { status: 500 });
  }
}
