import { asc, sql } from "drizzle-orm";
import { db } from "@/db";
import { products, storeSettings } from "@/db/schema";
import { DEFAULT_SETTINGS, INITIAL_PRODUCTS } from "@/lib/catalog";
import type { Product, StoreSettings, StoreSnapshot } from "@/lib/types";

const globalForSchema = globalThis as typeof globalThis & {
  __novaSchemaPromise?: Promise<void>;
};

async function createStoreSchema() {
  // Un verrou transactionnel évite les créations concurrentes lors de cold starts Vercel.
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(724196)`);
    await tx.execute(sql`
      create table if not exists products (
        id text primary key,
        name text not null,
        category text not null,
        price numeric(10, 2) not null,
        compare_at_price numeric(10, 2),
        description text not null,
        image text not null,
        badge text not null default '',
        rating real not null default 5,
        reviews integer not null default 0,
        stock integer not null default 0,
        variants jsonb not null default '[]'::jsonb,
        featured boolean not null default false,
        created_at timestamptz not null default now()
      )
    `);
    await tx.execute(sql`
      create table if not exists store_settings (
        id integer primary key,
        data jsonb not null,
        updated_at timestamptz not null default now()
      )
    `);
    await tx.execute(sql`
      create table if not exists orders (
        id text primary key,
        order_number text not null unique,
        customer jsonb not null,
        items jsonb not null,
        subtotal numeric(10, 2) not null,
        discount numeric(10, 2) not null,
        shipping numeric(10, 2) not null,
        total numeric(10, 2) not null,
        status text not null default 'confirmée',
        created_at timestamptz not null default now()
      )
    `);
  });
}

/** Rend le déploiement autonome : aucune commande SQL manuelle n'est nécessaire sur une base vide. */
export function ensureStoreSchema() {
  if (!globalForSchema.__novaSchemaPromise) {
    globalForSchema.__novaSchemaPromise = createStoreSchema().catch((error: unknown) => {
      globalForSchema.__novaSchemaPromise = undefined;
      throw error;
    });
  }
  return globalForSchema.__novaSchemaPromise;
}

export function productValues(product: Product) {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price.toFixed(2),
    compareAtPrice: product.compareAtPrice === null ? null : product.compareAtPrice.toFixed(2),
    description: product.description,
    image: product.image,
    badge: product.badge,
    rating: product.rating,
    reviews: product.reviews,
    stock: product.stock,
    variants: product.variants,
    featured: product.featured,
    createdAt: new Date(product.createdAt),
  };
}

function mapProduct(row: typeof products.$inferSelect): Product {
  return {
    ...row,
    price: Number(row.price),
    compareAtPrice: row.compareAtPrice === null ? null : Number(row.compareAtPrice),
    createdAt: row.createdAt.toISOString(),
  };
}

/** Initialise le catalogue une seule fois : supprimer tous les articles reste donc possible. */
export async function getStoreSnapshot(): Promise<StoreSnapshot> {
  await ensureStoreSchema();
  const existingSettings = await db.select().from(storeSettings).limit(1);

  if (existingSettings.length === 0) {
    await db.insert(storeSettings).values({ id: 1, data: DEFAULT_SETTINGS }).onConflictDoNothing();
    await db.insert(products).values(INITIAL_PRODUCTS.map(productValues)).onConflictDoNothing();
  }

  const [settingsRows, productRows] = await Promise.all([
    db.select().from(storeSettings).limit(1),
    db.select().from(products).orderBy(asc(products.createdAt)),
  ]);

  return {
    settings: settingsRows[0]?.data ?? DEFAULT_SETTINGS,
    products: productRows.map(mapProduct),
  };
}

export async function saveSettings(settings: StoreSettings) {
  await ensureStoreSchema();
  await db
    .insert(storeSettings)
    .values({ id: 1, data: settings, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: storeSettings.id,
      set: { data: settings, updatedAt: new Date() },
    });
}

export async function replaceStore(snapshot: StoreSnapshot) {
  await ensureStoreSchema();
  await db.transaction(async (tx) => {
    await tx.delete(products);
    if (snapshot.products.length > 0) {
      await tx.insert(products).values(snapshot.products.map(productValues));
    }
    await tx
      .insert(storeSettings)
      .values({ id: 1, data: snapshot.settings, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: storeSettings.id,
        set: { data: snapshot.settings, updatedAt: new Date() },
      });
  });
}
