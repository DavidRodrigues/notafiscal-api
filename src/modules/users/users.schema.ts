import { z } from "zod";

export const idParamSchema = z.object({
  id: z.string().uuid("Informe um id válido"),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto").max(120),
  email: z.string().trim().toLowerCase().email("Email inválido").max(180),
  password: z.string().min(8, "Senha precisa de no mínimo 8 caracteres").max(72),
  role: z.enum(["admin", "user"]).default("user"),
});

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    email: z.string().trim().toLowerCase().email("Email inválido").max(180).optional(),
    password: z.string().min(8).max(72).optional(),
    role: z.enum(["admin", "user"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Envie pelo menos um campo para atualizar",
  });

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(120).optional(),
  sort: z.enum(["created_at", "name", "email"]).default("created_at"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email inválido"),
  password: z.string().min(1, "Informe a senha"),
});