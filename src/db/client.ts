import { Pool } from "pg";
import { env } from "../config/env";
import { logger } from "../config/logger";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.DB_POOL_MAX,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  ssl: env.DATABASE_SSL ? { rejectUnauthorized: false } : undefined,
});

pool.on("error", (err) => {
  logger.error({ err }, "erro inesperado no pool do postgres");
});

export async function pingDatabase(): Promise<boolean> {
  const { rows } = await pool.query<{ ok: number }>("SELECT 1 AS ok");
  return rows[0]?.ok === 1;
}