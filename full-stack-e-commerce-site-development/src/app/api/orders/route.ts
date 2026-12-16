import { randomUUID } from "node:crypto";
import { eq, inArray, sql } from "drizzle-orm";
import { databaseErrorMessage, db } from "@/db";
import { orders, products } from "@/db/schema";
import { ensureStoreSchema } from "@/db/store";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, type CustomerDetails } from "@/lib/types";

export const dynamic = "force-dynamic";

type IncomingItem = {
  productId?: unknown;
  variant?: unknown;
  quantity?: unknown;
  name?: unknown;
  image?: unknown;
  price?: unknown;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { items?: IncomingItem[]; customer?: Partial<CustomerDetails>; promoCode?: string };
    const customer = body.customer;
    if (!body.items?.length || !customer) return Response.json({ error: "Le panier est vide." }, { status: 400 });

    const required = [customer.fullName, customer.email, customer.phone, customer.address, customer.city, customer.postalCode];
    if (required.some((field) => typeof field !== "string" || field.trim().length < 2) || !customer.email?.includes("@")) {
      return Response.json({ error: "Vérifiez les informations de livraison." }, { status: 400 });
    }

    const cleanCustomer: CustomerDetails = {
      fullName: String(customer.fullName).trim().slice(0, 120),
      email: String(customer.email).trim().slice(0, 180),
      phone: String(customer.phone).trim().slice(0, 40),
      address: String(customer.address).trim().slice(0, 300),
      city: String(customer.city).trim().slice(0, 120),
      postalCode: String(customer.postalCode).trim().slice(0, 20),
    };

    await ensureStoreSchema();
    const ids = body.items.map((item) => String(item.productId || ""));
    const databaseProducts = ids.length ? await db.select().from(products).where(inArray(products.id, ids)) : [];
    const requestedByProduct = new Map<string, number>();
    for (const item of body.items) {
      const id = String(item.productId || "");
      const quantity = Math.min(20, Math.max(1, Math.round(Number(item.quantity) || 1)));
      requestedByProduct.set(id, (requestedByProduct.get(id) || 0) + quantity);
    }
    for (const product of databaseProducts) {
      if ((requestedByProduct.get(product.id) || 0) > product.stock) {
        return Response.json({ error: `Stock insuffisant pour ${product.name}.` }, { status: 409 });
      }
    }

    const items = body.items.map((item) => {
      const databaseProduct = databaseProducts.find((product) => product.id === item.productId);
      const unitPrice = databaseProduct ? Number(databaseProduct.price) : Math.max(0, Number(item.price) || 0);
      return {
        productId: String(item.productId || ""),
        name: databaseProduct?.name || String(item.name || "Article").slice(0, 140),
        image: databaseProduct?.image || String(item.image || "").slice(0, 3_000_000),
        variant: String(item.variant || "Standard").slice(0, 80),
        quantity: Math.min(20, Math.max(1, Math.round(Number(item.quantity) || 1))),
        unitPrice,
      };
    });
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const discount = body.promoCode?.trim().toUpperCase() === "NOVA10" ? subtotal * 0.1 : 0;
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = Math.max(0, subtotal - discount + shipping);
    const now = new Date();
    const orderNumber = `NOVA-${now.getFullYear()}-${randomUUID().slice(0, 6).toUpperCase()}`;

    await db.transaction(async (tx) => {
      await tx.insert(orders).values({
        id: randomUUID(),
        orderNumber,
        customer: cleanCustomer,
        items,
        subtotal: subtotal.toFixed(2),
        discount: discount.toFixed(2),
        shipping: shipping.toFixed(2),
        total: total.toFixed(2),
      });
      // Chaque variante partage le stock physique de son produit.
      for (const [productId, quantity] of requestedByProduct) {
        if (databaseProducts.some((product) => product.id === productId)) {
          await tx.update(products).set({ stock: sql`greatest(0, ${products.stock} - ${quantity})` }).where(eq(products.id, productId));
        }
      }
    });

    return Response.json({ orderNumber, createdAt: now.toISOString(), subtotal, discount, shipping, total, storage: "server" });
  } catch (error) {
    console.error("Création de commande impossible", error);
    return Response.json({ error: databaseErrorMessage(error) }, { status: 500 });
  }
}
