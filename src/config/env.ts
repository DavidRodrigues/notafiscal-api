import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL é obrigatória"),
  DATABASE_SSL: z
    .string()
    .default("false")
    .transform((v) => v.toLowerCase() === "true"),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(50).default(5),
  JWT_SECRET: z.string().min(32, "JWT_SECRET precisa ter no mínimo 32 caracteres"),
  JWT_EXPIRES_IN: z.string().default("15m"),
  JWT_ISSUER: z.string().default("minha-api"),
  JWT_AUDIENCE: z.string().default("minha-api"),
  CORS_ORIGINS: z.string().default(""),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),
  TRUST_PROXY: z.coerce.number().int().min(0).default(1),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const detalhes = parsed.error.issues
    .map((i) => `${i.path.join(".")}: ${i.message}`)
    .join("\n");
  console.error(`Variáveis de ambiente inválidas:\n${detalhes}`);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";
export const corsOrigins = env.CORS_ORIGINS.split(",")
  .map((o) => o.trim())
  .filter(Boolean);