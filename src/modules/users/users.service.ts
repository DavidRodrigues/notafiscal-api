import bcrypt from "bcryptjs";
import { ConflictError, NotFoundError, UnauthorizedError } from "../../errors";
import { toUser } from "./users.mapper";
import { PgUsersRepository, type UsersRepository } from "./users.repository";
import type {
  CreateUserInput,
  ListUsersParams,
  UpdateUserInput,
  User,
} from "./users.types";

const BCRYPT_ROUNDS = 10;

export function makeUsersService(repo: UsersRepository = new PgUsersRepository()) {
  return {
    async create(input: CreateUserInput): Promise<User> {
      const existente = await repo.findByEmail(input.email);
      if (existente) {
        throw new ConflictError("Já existe um usuário com esse email", "EMAIL_TAKEN");
      }

      const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
      const row = await repo.create({
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
      });

      return toUser(row);
    },

    async list(params: ListUsersParams): Promise<{
      data: User[];
      meta: { page: number; limit: number; total: number; pages: number };
    }> {
      const { rows, total } = await repo.list(params);

      return {
        data: rows.map(toUser),
        meta: {
          page: params.page,
          limit: params.limit,
          total,
          pages: Math.max(1, Math.ceil(total / params.limit)),
        },
      };
    },

    async getById(id: string): Promise<User> {
      const row = await repo.findById(id);
      if (!row) {
        throw new NotFoundError("Usuário não encontrado", "USER_NOT_FOUND");
      }
      return toUser(row);
    },

    async update(id: string, input: UpdateUserInput): Promise<User> {
      const atual = await repo.findById(id);
      if (!atual) {
        throw new NotFoundError("Usuário não encontrado", "USER_NOT_FOUND");
      }

      if (input.email && input.email !== atual.email) {
        const existente = await repo.findByEmail(input.email);
        if (existente) {
          throw new ConflictError("Já existe um usuário com esse email", "EMAIL_TAKEN");
        }
      }

      const passwordHash = input.password
        ? await bcrypt.hash(input.password, BCRYPT_ROUNDS)
        : undefined;

      const row = await repo.update(id, {
        name: input.name,
        email: input.email,
        role: input.role,
        passwordHash,
      });

      if (!row) {
        throw new NotFoundError("Usuário não encontrado", "USER_NOT_FOUND");
      }
      return toUser(row);
    },

    async remove(id: string): Promise<void> {
      const removido = await repo.delete(id);
      if (!removido) {
        throw new NotFoundError("Usuário não encontrado", "USER_NOT_FOUND");
      }
    },

    async verifyCredentials(email: string, senha: string): Promise<User> {
      const row = await repo.findByEmail(email);
      if (!row) {
        throw new UnauthorizedError("Credenciais inválidas", "INVALID_CREDENTIALS");
      }

      const confere = await bcrypt.compare(senha, row.password_hash);
      if (!confere) {
        throw new UnauthorizedError("Credenciais inválidas", "INVALID_CREDENTIALS");
      }

      return toUser(row);
    },
  };
}

export const usersService = makeUsersService();