import { Pool } from "pg";

let pool: Pool | null = null;

export function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      ssl: process.env.DATABASE_URL.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
    });
    pool.on("error", (err) => {
      console.error("Unexpected PostgreSQL error on idle client", err);
    });
  }
  return pool;
}

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}
