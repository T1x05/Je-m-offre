import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __novaPostgresPool?: Pool;
  __novaDrizzleClient?: NodePgDatabase;
};

function getDatabaseUrl() {
  // POSTGRES_URL est aussi accepté pour les intégrations Vercel qui la créent automatiquement.
  const value = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING;
  const trimmed = value?.trim();
  if (!trimmed) return "";
  // Tolère une URL accidentellement collée avec des guillemets dans Vercel.
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function databaseIsConfigured() {
  return Boolean(getDatabaseUrl());
}

/** Transforme les erreurs techniques en consignes utiles sans révéler l'URL ou ses secrets. */
export function databaseErrorMessage(error: unknown) {
  const candidate = error as { code?: string; message?: string } | null;
  const code = candidate?.code || "";
  const message = candidate?.message || "";
  const searchable = `${code} ${message}`.toLowerCase();

  if (searchable.includes("database_url est manquante") || searchable.includes("database_url manquante")) {
    return "DATABASE_URL est absente du runtime. Ajoutez-la dans Vercel pour Production, puis redéployez.";
  }
  if (code === "28P01" || searchable.includes("password authentication failed")) {
    return "PostgreSQL refuse l’identifiant ou le mot de passe. Vérifiez DATABASE_URL et encodez les caractères spéciaux du mot de passe.";
  }
  if (code === "3D000" || searchable.includes("does not exist") && searchable.includes("database")) {
    return "La base indiquée dans DATABASE_URL n’existe pas. Vérifiez le nom de la base Neon/PostgreSQL.";
  }
  if (code === "42P01" || searchable.includes("relation") && searchable.includes("does not exist")) {
    return "Les tables sont absentes. Redéployez cette version : elle les créera automatiquement à la première requête.";
  }
  if (code === "42501" || searchable.includes("permission denied")) {
    return "L’utilisateur PostgreSQL n’a pas les droits nécessaires. Utilisez l’URL propriétaire de la base ou accordez les droits CREATE/INSERT/UPDATE.";
  }
  if (searchable.includes("self-signed") || searchable.includes("certificate") || searchable.includes("no pg_hba.conf entry")) {
    return "La connexion SSL PostgreSQL est refusée. Utilisez l’URL SSL du fournisseur, généralement terminée par ?sslmode=require.";
  }
  if (code === "ENOTFOUND" || searchable.includes("getaddrinfo")) {
    return "L’hôte PostgreSQL est introuvable. Vérifiez que DATABASE_URL contient l’adresse Neon/Vercel, pas 127.0.0.1 ni localhost.";
  }
  if (code === "ECONNREFUSED" || searchable.includes("econnrefused")) {
    return "La connexion PostgreSQL est refusée. Vérifiez l’hôte, le port et que DATABASE_URL ne pointe pas vers votre ordinateur local.";
  }
  if (code === "ETIMEDOUT" || code === "ECONNRESET" || searchable.includes("timeout")) {
    return "PostgreSQL ne répond pas dans le délai imparti. Vérifiez que la base est active et accessible depuis Vercel.";
  }
  if (code === "53300" || searchable.includes("too many clients")) {
    return "La base a atteint sa limite de connexions. Utilisez l’URL pooler de Neon ou augmentez sa limite de connexions.";
  }
  if (searchable.includes("invalid url") || searchable.includes("invalid connection string")) {
    return "DATABASE_URL est mal formée. Les caractères @, #, / ou : du mot de passe doivent être encodés en URL.";
  }
  return `Synchronisation PostgreSQL impossible${code ? ` (code ${code})` : ""}. Consultez /api/health pour obtenir le diagnostic de connexion.`;
}

/**
 * La connexion n'est créée qu'au premier accès SQL : le build reste indépendant de la base.
 * Le pool est volontairement limité sur Vercel pour ne pas saturer Neon lors des cold starts.
 */
function getDatabase(): NodePgDatabase {
  if (globalForDb.__novaDrizzleClient) return globalForDb.__novaDrizzleClient;

  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL est manquante. Ajoutez-la dans les variables d’environnement Vercel, puis redéployez.");
  }

  let hostname = "";
  try { hostname = new URL(databaseUrl).hostname; } catch { /* pg fournira l'erreur de format si nécessaire */ }
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  const sslDisabled = /[?&]sslmode=(disable|allow|prefer)(?:&|$)/i.test(databaseUrl);
  const useSsl = !isLocal && !sslDisabled;
  const onVercel = Boolean(process.env.VERCEL);

  const pool = globalForDb.__novaPostgresPool ?? new Pool({
    connectionString: databaseUrl,
    max: onVercel ? 1 : 5,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: onVercel ? 1_000 : 30_000,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
  const database = drizzle(pool);
  globalForDb.__novaPostgresPool = pool;
  globalForDb.__novaDrizzleClient = database;
  return database;
}

// Proxy léger : aucune connexion ni exception n'est déclenchée au simple import de `@/db`.
export const db = new Proxy({} as NodePgDatabase, {
  get(_target, property) {
    const database = getDatabase();
    const value = Reflect.get(database, property) as unknown;
    return typeof value === "function" ? value.bind(database) : value;
  },
});
