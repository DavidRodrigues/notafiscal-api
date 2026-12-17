import type { UserRole } from "../users/users.types";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}