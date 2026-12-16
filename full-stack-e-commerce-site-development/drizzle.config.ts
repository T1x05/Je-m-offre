import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: {
    // L'URL locale garde le starter utilisable dans le sandbox ; en production,
    // DATABASE_URL prend toujours la priorité (Neon, Supabase, Vercel Postgres…).
    url: process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db",
  },
});
