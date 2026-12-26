import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/db/schema";

/**
 * Global is used here to maintain a cached connection pool across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 *
 * DATABASE_URL validation is lazy (checked at first access) so a missing var
 * does not crash module imports during build or static analysis.
 */

interface PgCache {
  pool: Pool | null;
  db: NodePgDatabase<typeof schema> | null;
}

declare global {
  var __pgCache: PgCache | undefined;
}

const cached: PgCache = global.__pgCache ?? { pool: null, db: null };
if (!global.__pgCache) {
  global.__pgCache = cached;
}

export function getPool(): Pool {
  if (cached.pool) {
    return cached.pool;
  }

  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) {
    throw new Error(
      "Please define the DATABASE_URL environment variable inside .env.local"
    );
  }

  const pool = new Pool({
    connectionString: DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    keepAlive: true,
  });

  pool.on("error", (err) => {
    console.error("[pg] Unexpected idle client error:", err.message);
  });

  cached.pool = pool;
  return pool;
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (cached.db) {
    return cached.db;
  }
  const pool = getPool();
  const db = drizzle(pool, { schema });
  cached.db = db;
  return db;
}

/**
 * Lazily-initialized Drizzle database proxy so callers can import `db` directly
 * without throwing at module load time if DATABASE_URL isn't set yet.
 */
export const db: NodePgDatabase<typeof schema> = new Proxy(
  {} as NodePgDatabase<typeof schema>,
  {
    get(_target, prop, receiver) {
      const instance = getDb();
      const value = Reflect.get(instance, prop, receiver);
      return typeof value === "function" ? value.bind(instance) : value;
    },
  }
);

/**
 * Attach `_id` alongside `id` for backward compatibility with UI components
 * and serialize Dates into plain JSON for RSC boundary passing.
 */
export function withLegacyId<TOut = any>(
  row: { id?: string | null } & Record<string, any>
): TOut {
  const plain = JSON.parse(JSON.stringify(row)) as Record<string, any>;
  for (const key of Object.keys(plain)) {
    if (plain[key] === null && key !== "erpTechnologyStack" && key !== "testimonial") {
      delete plain[key];
    }
  }
  return {
    ...plain,
    _id: plain._id || (plain.id ?? ""),
  } as TOut;
}

export function withLegacyIds<TOut = any>(
  rows: Array<{ id?: string | null } & Record<string, any>>
): TOut[] {
  return rows.map((row) => withLegacyId<TOut>(row));
}
