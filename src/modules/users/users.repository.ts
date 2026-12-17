import { Pool } from "pg";
import { pool } from "../../db/client";
import { ConflictError } from "../../errors";
import type { ListUsersParams, UserRole } from "./users.types";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface UsersRepository {
  findById(id: string): Promise<UserRow | null>;
  findByEmail(email: string): Promise<UserRow | null>;
  list(params: ListUsersParams): Promise<{ rows: UserRow[]; total: number }>;
  create(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
  }): Promise<UserRow>;
  update(
    id: string,
    patch: { name?: string; email?: string; passwordHash?: string; role?: UserRole },
  ): Promise<UserRow | null>;
  delete(id: string): Promise<boolean>;
}

const SORT_COLUMNS = {
  created_at: "created_at",
  name: "name",
  email: "email",
} as const;

export class PgUsersRepository implements UsersRepository {
  constructor(private readonly db: Pool = pool) {}

  async findById(id: string): Promise<UserRow | null> {
    const { rows } = await this.db.query<UserRow>(
      "SELECT * FROM users WHERE id = $1 LIMIT 1",
      [id],
    );
    return rows[0] ?? null;
  }

  async findByEmail(email: string): Promise<UserRow | null> {
    const { rows } = await this.db.query<UserRow>(
      "SELECT * FROM users WHERE lower(email) = lower($1) LIMIT 1",
      [email],
    );
    return rows[0] ?? null;
  }

  async list(params: ListUsersParams): Promise<{ rows: UserRow[]; total: number }> {
    const values: unknown[] = [];
    let where = "";

    if (params.search) {
      values.push(`%${params.search}%`);
      where = "WHERE name ILIKE $1 OR email ILIKE $1";
    }

    const totalResult = await this.db.query<{ count: string }>(
      `SELECT count(*)::text AS count FROM users ${where}`,
      values,
    );

    const column = SORT_COLUMNS[params.sort];
    const direction = params.order === "asc" ? "ASC" : "DESC";
    const offset = (params.page - 1) * params.limit;

    const { rows } = await this.db.query<UserRow>(
      `SELECT * FROM users ${where}
       ORDER BY ${column} ${direction}, id ASC
       LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, params.limit, offset],
    );

    return { rows, total: Number(totalResult.rows[0]?.count ?? 0) };
  }

  async create(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
  }): Promise<UserRow> {
    try {
      const { rows } = await this.db.query<UserRow>(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [input.name, input.email, input.passwordHash, input.role],
      );
      return rows[0]!;
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictError("Já existe um usuário com esse email", "EMAIL_TAKEN");
      }
      throw err;
    }
  }

  async update(
    id: string,
    patch: { name?: string; email?: string; passwordHash?: string; role?: UserRole },
  ): Promise<UserRow | null> {
    const sets: string[] = [];
    const values: unknown[] = [];

    if (patch.name !== undefined) {
      values.push(patch.name);
      sets.push(`name = $${values.length}`);
    }
    if (patch.email !== undefined) {
      values.push(patch.email);
      sets.push(`email = $${values.length}`);
    }
    if (patch.passwordHash !== undefined) {
      values.push(patch.passwordHash);
      sets.push(`password_hash = $${values.length}`);
    }
    if (patch.role !== undefined) {
      values.push(patch.role);
      sets.push(`role = $${values.length}`);
    }

    if (sets.length === 0) {
      return this.findById(id);
    }

    sets.push("updated_at = now()");
    values.push(id);

    try {
      const { rows } = await this.db.query<UserRow>(
        `UPDATE users SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING *`,
        values,
      );
      return rows[0] ?? null;
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictError("Já existe um usuário com esse email", "EMAIL_TAKEN");
      }
      throw err;
    }
  }

  async delete(id: string): Promise<boolean> {
    const { rowCount } = await this.db.query("DELETE FROM users WHERE id = $1", [id]);
    return (rowCount ?? 0) > 0;
  }
}

function isUniqueViolation(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: string }).code === "23505";
}