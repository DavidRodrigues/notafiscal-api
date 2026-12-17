import type { AuthUser } from "../modules/auth/auth.types";

declare global {
  namespace Express {
    interface Request {
      id: string;
      user?: AuthUser;
    }
  }
}

export {};