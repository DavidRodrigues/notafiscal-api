import { usersService as defaultUsersService } from "../users/users.service";
import { signAccessToken } from "./jwt";
import type { CreateUserInput, User } from "../users/users.types";

export function makeAuthService(
  users: typeof defaultUsersService = defaultUsersService,
) {
  const emitir = (user: User) => ({
    user,
    token: signAccessToken({ sub: user.id, email: user.email, role: user.role }),
    tokenType: "Bearer",
  });

  return {
    async register(input: CreateUserInput) {
      const user = await users.create(input);
      return emitir(user);
    },

    async login(email: string, senha: string) {
      const user = await users.verifyCredentials(email, senha);
      return emitir(user);
    },

    async me(id: string) {
      return users.getById(id);
    },
  };
}

export const authService = makeAuthService();