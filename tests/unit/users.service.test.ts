import { describe, expect, it } from "vitest";
import { makeUsersService } from "../../src/modules/users/users.service";
import type { UserRow, UsersRepository } from "../../src/modules/users/users.repository";
import { ConflictError, NotFoundError } from "../../src/errors";

function fakeRepo(inicial: UserRow[] = []): UsersRepository {
  const rows = [...inicial];

  return {
    async findById(id) {
      return rows.find((r) => r.id === id) ?? null;
    },
    async findByEmail(email) {
      return rows.find((r) => r.email.toLowerCase() === email.toLowerCase()) ?? null;
    },
    async list({ page, limit }) {
      const offset = (page - 1) * limit;
      return { rows: rows.slice(offset, offset + limit), total: rows.length };
    },
    async create(input) {
      const agora = new Date();
      const row: UserRow = {
        id: crypto.randomUUID(),
        name: input.name,
        email: input.email,
        password_hash: input.passwordHash,
        role: input.role,
        created_at: agora,
        updated_at: agora,
      };
      rows.push(row);
      return row;
    },
    async update(id, patch) {
      const row = rows.find((r) => r.id === id);
      if (!row) return null;
      if (patch.name !== undefined) row.name = patch.name;
      if (patch.email !== undefined) row.email = patch.email;
      if (patch.passwordHash !== undefined) row.password_hash = patch.passwordHash;
      if (patch.role !== undefined) row.role = patch.role;
      row.updated_at = new Date();
      return row;
    },
    async delete(id) {
      const idx = rows.findIndex((r) => r.id === id);
      if (idx < 0) return false;
      rows.splice(idx, 1);
      return true;
    },
  };
}

describe("usersService", () => {
  it("cria usuário e nunca devolve o hash da senha", async () => {
    const service = makeUsersService(fakeRepo());
    const user = await service.create({
      name: "David",
      email: "david@exemplo.com",
      password: "senha-segura",
      role: "user",
    });

    expect(user.email).toBe("david@exemplo.com");
    expect(JSON.stringify(user)).not.toContain("password");
  });

  it("bloqueia email duplicado", async () => {
    const service = makeUsersService(fakeRepo());
    await service.create({ name: "David", email: "david@exemplo.com", password: "senha-segura", role: "user" });

    await expect(
      service.create({ name: "Outro", email: "DAVID@exemplo.com", password: "senha-segura", role: "user" }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("valida credenciais contra o hash", async () => {
    const service = makeUsersService(fakeRepo());
    await service.create({ name: "David", email: "david@exemplo.com", password: "senha-segura", role: "user" });

    const autenticado = await service.verifyCredentials("david@exemplo.com", "senha-segura");
    expect(autenticado.email).toBe("david@exemplo.com");

    await expect(service.verifyCredentials("david@exemplo.com", "errada")).rejects.toBeInstanceOf(Error);
  });

  it("estoura 404 ao buscar id inexistente", async () => {
    const service = makeUsersService(fakeRepo());
    await expect(service.getById(crypto.randomUUID())).rejects.toBeInstanceOf(NotFoundError);
  });
});