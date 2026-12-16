import { DEFAULT_SETTINGS } from "./catalog";
import { CATEGORIES, isCategory, type Product, type StoreSettings, type StoreSnapshot } from "./types";

const text = (value: unknown, fallback = "", max = 5000) =>
  typeof value === "string" ? value.slice(0, max) : fallback;
const finite = (value: unknown, fallback = 0) => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export function normalizeProduct(input: unknown): Product | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  const name = text(value.name, "", 140).trim();
  const image = text(value.image, "", 3_000_000).trim();
  const price = finite(value.price, -1);
  if (!name || !image || !isCategory(value.category) || price < 0) return null;

  const created = text(value.createdAt, new Date().toISOString(), 40);
  const compareAt = value.compareAtPrice === null || value.compareAtPrice === "" || value.compareAtPrice === undefined
    ? null
    : Math.max(0, finite(value.compareAtPrice));

  return {
    id: text(value.id, "", 160).trim() || `article-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    category: value.category,
    price: Math.round(price * 100) / 100,
    compareAtPrice: compareAt,
    description: text(value.description, "", 1200).trim(),
    image,
    badge: text(value.badge, "", 60).trim(),
    rating: Math.min(5, Math.max(0, finite(value.rating, 5))),
    reviews: Math.max(0, Math.round(finite(value.reviews))),
    stock: Math.max(0, Math.round(finite(value.stock))),
    variants: Array.isArray(value.variants)
      ? value.variants.filter((item): item is string => typeof item === "string").map((item) => item.trim().slice(0, 80)).filter(Boolean).slice(0, 30)
      : [],
    featured: Boolean(value.featured),
    createdAt: Number.isNaN(Date.parse(created)) ? new Date().toISOString() : new Date(created).toISOString(),
  };
}

export function normalizeSettings(input: unknown): StoreSettings {
  const value = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const result = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(result) as Array<keyof StoreSettings>) {
    result[key] = text(value[key], result[key], key === "logoUrl" || key === "heroImage" ? 3_000_000 : 2000);
  }
  return result;
}

export function normalizeSnapshot(input: unknown): StoreSnapshot | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (!Array.isArray(value.products)) return null;
  const products = value.products.map(normalizeProduct).filter((item): item is Product => item !== null);
  if (products.length !== value.products.length || products.length > 500) return null;
  const ids = new Set(products.map((product) => product.id));
  if (ids.size !== products.length) return null;
  return { products, settings: normalizeSettings(value.settings) };
}

export function isValidProductDraft(input: unknown) {
  return normalizeProduct(input) !== null;
}

export const categoryList = CATEGORIES;
