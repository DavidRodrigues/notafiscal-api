import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";

const dir = path.resolve(process.cwd(), "db/migrations");

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
});

await client.connect();
await client.query("SELECT pg_advisory_lock(918273)");
await client.query(`
  CREATE TABLE IF NOT EXISTS _migrations (
    name text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )
`);

const arquivos = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
const { rows } = await client.query("SELECT name FROM _migrations");
const aplicadas = new Set(rows.map((r) => r.name));

for (const arquivo of arquivos) {
  if (aplicadas.has(arquivo)) {
    console.log(`pulando ${arquivo}`);
    continue;
  }

  const sql = await readFile(path.join(dir, arquivo), "utf8");
  console.log(`aplicando ${arquivo}`);

  await client.query("BEGIN");
  try {
    await client.query(sql);
    await client.query("INSERT INTO _migrations (name) VALUES ($1)", [arquivo]);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  }
}

await client.query("SELECT pg_advisory_unlock(918273)");
await client.end();
console.log("migrações em dia");