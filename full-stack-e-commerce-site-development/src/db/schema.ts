import { boolean, integer, jsonb, numeric, pgTable, real, text, timestamp } from "drizzle-orm/pg-core";
import type { Category, CustomerDetails, StoreSettings } from "@/lib/types";

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").$type<Category>().notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  compareAtPrice: numeric("compare_at_price", { precision: 10, scale: 2 }),
  description: text("description").notNull(),
  image: text("image").notNull(),
  badge: text("badge").notNull().default(""),
  rating: real("rating").notNull().default(5),
  reviews: integer("reviews").notNull().default(0),
  stock: integer("stock").notNull().default(0),
  variants: jsonb("variants").$type<string[]>().notNull().default([]),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const storeSettings = pgTable("store_settings", {
  id: integer("id").primaryKey().default(1),
  data: jsonb("data").$type<StoreSettings>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customer: jsonb("customer").$type<CustomerDetails>().notNull(),
  items: jsonb("items").$type<Array<Record<string, unknown>>>().notNull(),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: numeric("discount", { precision: 10, scale: 2 }).notNull(),
  shipping: numeric("shipping", { precision: 10, scale: 2 }).notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("confirmée"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
